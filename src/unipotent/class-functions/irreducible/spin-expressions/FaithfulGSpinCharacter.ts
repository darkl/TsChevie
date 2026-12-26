import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  enumerationBudget,
  moduloOne,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase, rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import {
  evenOrthogonalJordanClass,
  oddOrthogonalJordanClass,
} from '../../symbolic/orthogonal/OrthogonalJordanCycles.js';
import { nonSelfDualCycleConditions } from '../../symbolic/signed-cycles/SignedCycleData.js';
import { elementPower, immutableElement } from '../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import { symbolicConstant, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import { faithfulMultiplier, spinSlots } from '../assembly/SpinSlots.js';
import {
  normalizedOrthogonalCharacter,
  orthogonalCharacterCoordinates,
  orthogonalCharacterDegree,
  orthogonalCharacterDomain,
  type OrthogonalCharacterDomain,
} from '../orthogonal/OrthogonalCharacterDomain.js';
import type {
  OrthogonalCharacterCondition,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterFactor,
  OrthogonalValueParameter,
  SpecializedOrthogonalCharacterExpression,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { scalarCoordinates } from '../orthogonal-variants/OrthogonalSimilitudeSource.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { faithfulGSpinTerms, type FaithfulGSpinTerm } from './FaithfulGSpinTerms.js';
import { checkNorm, spinNormCondition, type VectorSpinNormCondition } from './SpinNorm.js';

/** Nonsquare dual multiplier with only linear and unitary returns. */
export interface FaithfulGSpinCharacter {
  /** Coordinates k_i in the order of the GL and U factors. */
  readonly factors: readonly OrthogonalCharacterFactor[];
  /** Next coordinate m, odd and reduced to [0,q−1) before taking a half. */
  readonly multiplierCharacter: string;
  /** Optional final coordinate a on the Clifford norm. The scalar exponent is m+2a. */
  readonly normCharacter?: string;
  /** Dual frame in even dimension. Omission gives +1. */
  readonly orientation?: Sign;
}

type Vector = Extract<OrthogonalValueParameter, { stratum: 'semisimple-cycles' }>;

/** Write the point as t g, with g a geometric Spin lift of a marked SO projection. */
export interface FaithfulGSpinPoint {
  /** Native SO labels, including the negative connected column in odd dimension. */
  readonly vector: Vector;
  /** Scalar t in the base field or its quadratic extension. The default is one. */
  readonly scalar?: SymbolicElement;
  /** Sign relative to the marked half determinant. Negating t also negates this sign. */
  readonly lift: Sign;
}

/** Put μ=m/(q−1). In turns y_i=(k_i+δ_i μ)/(q^d−ε), with δ_i=1 for U and 0 for GL.
 * The 2d entries q^j y_i and μ−q^j y_i for 0≤j<d must be distinct and disjoint from
 * the other orbits. This also excludes y_i with 2y_i=μ modulo one. */
export type FaithfulGSpinCondition =
  | { readonly kind: 'nonsquare-multiplier'; readonly coordinate: number }
  | {
      readonly kind: 'full-similitude-orbit';
      readonly coordinate: number;
      readonly degree: number;
      readonly sign: Sign;
      readonly multiplierCoordinate: number;
    }
  | Extract<OrthogonalCharacterCondition, { kind: 'distinct-dual-orbits' }>;

/** An individual GSpin value with the resolved dual spectrum and its restriction test. */
export interface SpecializedFaithfulGSpinCharacter
  extends SpecializedOrthogonalCharacterExpression {
  /** Same value with the phases resolved and q still formal in every coefficient. */
  readonly polynomial: CyclotomicHalfPolynomial;
  /** Reduced dual multiplier μ and full primary logarithms y_i in turns. */
  readonly multiplier: Rational;
  readonly phases: readonly Rational[];
  /** Exponent on scalar matrices, including the optional norm twist. */
  readonly scalarExponent: bigint;
  /** Phase of the Clifford norm t² in turns. */
  readonly norm: Rational;
  /** A split restriction to Spin gives a pair sum on Spin arguments. */
  readonly splits: boolean;
}

function projection(domain: OrthogonalCharacterDomain, vector: Vector) {
  if (vector.kind === 'even-orthogonal') {
    if (vector.characteristic !== undefined) {
      throw new RangeError('Use odd characteristic for faithful GSpin');
    }
    return evenOrthogonalJordanClass(domain.rank, domain.form, vector);
  }
  const data = oddOrthogonalJordanClass(domain.rank, vector);
  // Ordinary SO fuses the two negative labels by compensation on the
  // positive space. In the covering group the compensation changes the lift.
  const label = vector.minusOne?.unipotentLabel;
  if (label === undefined || data.marked.minusOne === undefined) {
    return data;
  }
  const minusOne = Object.freeze({ ...data.marked.minusOne, unipotentLabel: label });
  return { ...data, marked: Object.freeze({ ...data.marked, minusOne }) };
}

function chart(character: FaithfulGSpinCharacter) {
  const { coordinates, conditions } = orthogonalCharacterCoordinates({
    factors: character.factors,
  });
  const multiplierCoordinate = coordinates.length;
  const names = [character.multiplierCharacter];
  if (character.normCharacter !== undefined) {
    names.push(character.normCharacter);
  }
  const free = coordinates.map((c) => {
    if (c.sign === -1) {
      return Object.freeze({ ...c, multiplierPower: 1 });
    }
    return c;
  });
  const tests: FaithfulGSpinCondition[] = [
    Object.freeze({ kind: 'nonsquare-multiplier', coordinate: multiplierCoordinate }),
  ];
  for (const condition of conditions) {
    if (condition.kind === 'full-reciprocal-orbit') {
      tests.push(
        Object.freeze({ ...condition, kind: 'full-similitude-orbit', multiplierCoordinate }),
      );
    } else if (condition.kind === 'distinct-dual-orbits') {
      tests.push(condition);
    }
  }
  return { coordinates: scalarCoordinates(free, names), conditions: Object.freeze(tests) };
}

/** Formal faithful GSpin row in the nonsquare series with type-A dual centralizer. */
export class FaithfulGSpinCharacterExpression {
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
  readonly coveringSign = -1 as const;
  readonly character: FaithfulGSpinCharacter;
  readonly parameter: FaithfulGSpinPoint;
  readonly degree: ValuePolynomial;
  /** Ordered k_i, m and optional a. On a unitary factor multiplierPower=1 records the affine shift. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly characterConditions: readonly FaithfulGSpinCondition[];
  /** Odd characteristic, rational scalar square and disjoint primitive vector orbits. */
  readonly conditions: readonly SymbolicClassCondition[];
  readonly norm: SymbolicElement;
  readonly normCondition: VectorSpinNormCondition;
  /** Collected powers in the original reciprocal frame, including the scalar twist. */
  readonly terms: readonly FaithfulGSpinTerm[];

  /** Construct the expression in the supplied SO vector frame.
   * @throws RangeError for incompatible ranks, rational labels, marks or term budget. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: FaithfulGSpinCharacter,
    point: FaithfulGSpinPoint,
    maximumTerms: number = 100_000,
  ) {
    const limit = enumerationBudget(maximumTerms, 'maximumTerms');
    const domain = orthogonalCharacterDomain(input, point.vector);
    this.dimension = 2 * domain.rank + Number(!domain.even);
    this.form = domain.form;
    if (this.dimension < 3 || (!domain.even && character.orientation !== undefined)) {
      throw new RangeError(
        'Use dimension at least three and a dual orientation only in even dimension',
      );
    }
    const orientation = checkedSign(character.orientation ?? 1, 'Dual frame');
    let frame: 'even' | 'odd' = 'even';
    if (orientation === -1) {
      frame = 'odd';
    }
    const row = normalizedOrthogonalCharacter(
      { factors: character.factors, orientation: frame },
      domain,
    );
    this.character = Object.freeze({ ...character, factors: row.factors });
    const dual = chart(this.character);
    this.characterCoordinates = dual.coordinates;
    this.characterConditions = dual.conditions;
    this.degree = orthogonalCharacterDegree(row, domain);

    const data = projection(domain, point.vector);
    const lift = checkedSign(point.lift, 'Kernel translate');
    const scalar = immutableElement(point.scalar ?? symbolicConstant(1));
    if (scalar.field.degree !== 1 && scalar.field.degree !== 2) {
      throw new RangeError('A scalar with rational square belongs to the quadratic extension');
    }
    this.parameter = Object.freeze({ vector: data.marked, lift, scalar });
    this.norm = elementPower(scalar, 2);
    this.normCondition = spinNormCondition(data.marked);
    const conditions: SymbolicClassCondition[] = [
      Object.freeze({ kind: 'characteristic-not', prime: 2 }),
      ...nonSelfDualCycleConditions(data.linear.blocks, symbolicConstant(1)),
    ];
    if (scalar.field.degree === 2) {
      conditions.push(
        Object.freeze({
          kind: 'equal',
          left: symbolicFrobenius(this.norm).expression,
          right: this.norm.expression,
        }),
      );
    }
    this.conditions = Object.freeze(conditions);
    this.terms = faithfulGSpinTerms(
      domain,
      row,
      data,
      scalar,
      lift,
      character.normCharacter !== undefined,
      limit,
    );
    Object.freeze(this);
  }

  #resolve(options: DeligneLusztigExpressionSpecialization) {
    const { vector, scalar } = this.parameter;
    const elements = vector.cycles.map((c) => c.element);
    const { q, values } = validatedEigenvalues(
      [...elements, scalar ?? symbolicConstant(1)],
      this.conditions,
      options,
    );
    const norm = checkNorm(this.normCondition, this.norm, q, values);
    const residues = options.character?.map(integer);
    if (residues === undefined || residues.length !== this.characterCoordinates.length) {
      throw new RangeError('Supply the return residues, multiplier and any selected norm twist');
    }
    const n = this.character.factors.length;
    const { multiplier, exponent } = faithfulMultiplier(q, new Rational(residues[n], q - 1n));
    residues[n] = exponent;
    const slots = spinSlots(
      q,
      multiplier,
      this.character.factors.map((factor, i) => {
        const c = this.characterCoordinates[i];
        const phase = multiplier
          .mul(c.multiplierPower ?? 0)
          .add(residues[i])
          .div(c.modulus.evaluate(q).toBigInt());
        return { ...factor, phase };
      }),
    );
    const splits = slots.matched && (this.dimension % 2 !== 0 || slots.a % 2 === 0);
    const scalarExponent = exponent + 2n * (residues[n + 1] ?? 0n);
    const phases = Object.freeze(slots.freeFactors.map((f) => f.phase));
    let polynomial = new CyclotomicHalfPolynomial([]);
    const terms = this.terms.map((term) => {
      let angle = new Rational(0);
      for (const p of term.theta.powers) {
        const turns = eigenvaluePhase(p.argument, q, values);
        angle = angle.add(turns.mul(p.exponent.evaluate(q)).mul(residues[p.coordinate]));
      }
      const theta = rootOfUnity(moduloOne(angle));
      polynomial = polynomial.add(CyclotomicHalfPolynomial.of(term.coefficient).scale(theta));
      return { theta, coefficient: term.coefficient };
    });
    return { fieldSize: q, multiplier, scalarExponent, norm, phases, splits, polynomial, terms };
  }

  /** Resolve each rational mark and spectral phase, keeping the polynomial in q.
   * @throws RangeError for an incompatible field, scalar, class or dual orbit. */
  polynomialValue(options: DeligneLusztigExpressionSpecialization): CyclotomicHalfPolynomial {
    return this.#resolve(options).polynomial;
  }

  /** Evaluate the exact row and restriction test after checking both domains, even at a zero.
   * @throws RangeError for an incompatible field, scalar, class or dual orbit. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedFaithfulGSpinCharacter {
    const { terms, ...result } = this.#resolve(options);
    const degree = this.degree.evaluate(result.fieldSize).toBigInt();
    const values = terms.map((t) => {
      const coefficient = Rational.of(t.coefficient.evaluate(result.fieldSize));
      return Object.freeze({ coefficient, theta: t.theta, contribution: t.theta.mul(coefficient) });
    });
    return Object.freeze({
      ...result,
      degree,
      terms: Object.freeze(values),
      value: values.reduce((sum, t) => sum.add(t.contribution), CyclotomicNumber.of(0)),
    });
  }
}

/** Construct an individual nonsquare-multiplier GSpin row with only GL and U returns.
 * @param input SO vector datum of the projection, including the rational twist in type D.
 * @param character Ordered free primaries, multiplier character and optional norm twist.
 * @param point Marked rational Jordan class, scalar and covering sign.
 * @param maximumTerms Bound on torus expansions and intersections.
 * @example
 * const row=faithfulGSpinCharacterExpression(rootdatum('so',3),
 *   {factors:[{degree:1,sign:1,partition:[1],character:'k'}],multiplierCharacter:'m'},
 *   {vector:{kind:'odd-orthogonal',stratum:'semisimple-cycles',cycles:[],plusOne:{rank:1}},lift:1});
 * row.degree.toString(); // "q + 1"
 * @throws RangeError for incompatible vector data, marks, dual factors or budget. */
export function faithfulGSpinCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: FaithfulGSpinCharacter,
  point: FaithfulGSpinPoint,
  maximumTerms?: number,
): FaithfulGSpinCharacterExpression {
  return new FaithfulGSpinCharacterExpression(input, character, point, maximumTerms);
}
