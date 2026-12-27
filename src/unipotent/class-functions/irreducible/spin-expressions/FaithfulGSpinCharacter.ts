import type { SpinCentralCharacter } from '../spin-central/SpinCentre.js';
import {
  faithfulCentralConditions,
  resolveCentre,
  type SpinCentralCondition,
} from '../spin-central/SpinConditions.js';
import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type {
  ClassicalSymbol,
  SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { spinPhase } from './SpinPhases.js';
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
  orthogonalCharacterCoordinates,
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
import { returnSignAt } from '../spin/SpinReturnSigns.js';
import { faithfulGSpinSpectrum } from './FaithfulGSpinSpectrum.js';
import { faithfulGSpinTerms, type FaithfulGSpinTerm } from './FaithfulGSpinTerms.js';
import { checkNorm, spinNormCondition, type VectorSpinNormCondition } from './SpinNorm.js';

/** Nonsquare dual multiplier, optional quadratic return and all GL and U factors. */
export interface FaithfulGSpinCharacter {
  /** Symbol on c²=μ over q². Omit for rank zero. Use odd defect in B and even defect in D. */
  readonly symbol?: SymbolRows;
  /** Required exactly for unequal D rows. Use + for (X+Z)/√2 and − for (X−Z)/√2
   * in the largest-single convention of §33, independently of the dual frame. */
  readonly constituent?: '+' | '-';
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
  /** Eligibility of both constituents when the restriction to Spin splits. */
  readonly centre: SpinCentralCharacter;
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

/** Validate a faithful spectrum independently of which class meets its torus. */
export function faithfulCoordinates(
  q: bigint,
  character: FaithfulGSpinCharacter,
  coordinates: readonly OrthogonalCharacterCoordinate[],
  options: DeligneLusztigExpressionSpecialization,
) {
  const residues = options.character?.map(integer);
  if (residues === undefined || residues.length !== coordinates.length) {
    throw new RangeError('Supply the return residues, multiplier and any selected norm twist');
  }
  const n = character.factors.length;
  const { multiplier, exponent } = faithfulMultiplier(q, new Rational(residues[n], q - 1n));
  residues[n] = exponent;
  const slots = spinSlots(
    q,
    multiplier,
    character.factors.map((factor, i) => {
      const c = coordinates[i];
      const phase = multiplier
        .mul(c.multiplierPower ?? 0)
        .add(residues[i])
        .div(c.modulus.evaluate(q).toBigInt());
      return { ...factor, phase };
    }),
  );
  const scalarExponent = exponent + 2n * (residues[n + 1] ?? 0n);
  const phases = Object.freeze(slots.freeFactors.map((f) => f.phase));
  return { residues, slots, scalarExponent, phases, multiplier };
}

/** Common chart for the full GSpin spectrum and its two-centre induction. */
export function faithfulChart(character: FaithfulGSpinCharacter) {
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

/** Formal faithful GSpin row with a nonsquare dual multiplier in odd characteristic. */
export class FaithfulGSpinCharacterExpression {
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
  readonly coveringSign = -1 as const;
  /** Kernel tests in the normalized k,m and optional norm coordinates. */
  readonly centralConditions: readonly SpinCentralCondition[];
  /** Normalized return symbol, including the vacuum when there is no quadratic factor. */
  readonly symbol: ClassicalSymbol;
  /** Witt sign of the orthogonal return in D, +1 for a symplectic or absent return. */
  readonly returnSign: Sign;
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
    const spectrum = faithfulGSpinSpectrum(domain, character, limit);
    this.symbol = spectrum.symbol;
    this.returnSign = spectrum.delta;
    this.character = Object.freeze({
      ...character,
      symbol: this.symbol.rows,
      factors: spectrum.row.factors,
    });
    const dual = faithfulChart(this.character);
    this.characterCoordinates = dual.coordinates;
    this.characterConditions = dual.conditions;
    this.centralConditions = faithfulCentralConditions(
      this.dimension,
      this.form,
      this.symbol.rank,
      character.orientation ?? 1,
      this.character.factors,
      character.normCharacter !== undefined,
    );
    this.degree = spectrum.degree;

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
      spectrum,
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
    const { residues, slots, scalarExponent, phases, multiplier } = faithfulCoordinates(
      q,
      this.character,
      this.characterCoordinates,
      options,
    );
    const splits =
      slots.matched && (this.dimension % 2 !== 0 || this.returnSign === (-1) ** slots.a);
    const sign = returnSignAt(q);
    let polynomial = new CyclotomicHalfPolynomial([]);
    const terms = this.terms.map((term) => {
      const theta = spinPhase(term.theta.powers, q, values, residues).mul(
        sign(term.theta.sourceSign),
      );
      polynomial = polynomial.add(CyclotomicHalfPolynomial.of(term.coefficient).scale(theta));
      return { theta, coefficient: term.coefficient };
    });
    const centre = resolveCentre(
      this.dimension,
      this.coveringSign,
      this.centralConditions,
      q,
      residues,
    );
    return {
      centre,
      fieldSize: q,
      multiplier,
      scalarExponent,
      norm,
      phases,
      splits,
      polynomial,
      terms,
    };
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

/** Construct one ordinary nonsquare-multiplier GSpin row for any compatible return symbol.
 * @param input SO vector datum of the projection, including the rational twist in type D.
 * @param character Return symbol and order, GL and U primaries, multiplier and optional norm twist.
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
