import type { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { immutableElement } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { characterExponents } from '../even-symplectic/EvenCharacterSpecialization.js';
import {
  prescribedPhase,
  negativeQuadraticSign,
  pairedPhasePolynomial,
  characterPhasePolynomial,
} from '../CharacterPhases.js';
import { orthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import { OrthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import { evaluateOrthogonalCharacter } from '../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterTerm,
  SpecializedOrthogonalCharacterExpression,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalSpinorPhase } from '../orthogonal/OrthogonalSpinorPhase.js';
import {
  orthogonalSourceTerms,
  scalarCoordinates,
} from '../orthogonal-variants/OrthogonalSimilitudeSource.js';
import { vectorFixedMatch, vectorNegation } from './SpinSlots.js';

/** The Clifford norm N of the GSpin point and the name of its twisting character. */
export interface VectorSpinTwist {
  /** A nonzero base-field element. Its square class must be the vector spinor norm. */
  readonly norm: SymbolicElement;
  /** The last dual coordinate, with exponent k modulo q−1 and scalar exponent 2k. */
  readonly normCharacter: string;
}

/** Negation test on one free dual orbit. For some partner j and 0 ≤ a < degree,
 * require k_i + halfModulus ≡ ±q^a k_j modulo modulus. */
export interface VectorSpinOrbitTest {
  readonly coordinate: number;
  readonly degree: number;
  readonly modulus: LaurentPolynomial;
  readonly halfModulus: RationalLaurentPolynomial;
  /** Indices of returns with the same degree, sign and unipotent partition. */
  readonly partners: readonly number[];
  /** For simultaneous D forks, exclude 2k_i ≡ halfModulus on an odd multiplicity. */
  readonly excludeOrderFour: boolean;
}

/** Restriction of the vector row to Spin. A split restriction is displayed as a sum. */
export interface VectorSpinRestriction {
  /** Conditional means that the indicated residue tests are still to be applied. */
  readonly kind: 'individual' | 'pair-sum' | 'conditional';
  /** Negation must exchange equal fixed labels, with an extra frame test for degenerate D. */
  readonly fixed: 'different' | 'equal' | 'degenerate';
  /** All tests must hold simultaneously for a split restriction. */
  readonly orbits: readonly VectorSpinOrbitTest[];
}

/** The quadratic character of the Clifford norm must equal the product
 * of sign, the indicated quadratic character of −1 and the displayed powers. */
export interface VectorSpinNormCondition {
  readonly sign: 1 | -1;
  readonly quadraticMinusOne: boolean;
  readonly powers: NonNullable<OrthogonalCharacterTerm['orthogonalPhase']>;
  /** Exponent (q−1)/2 on the norm, which is one for a Spin argument. */
  readonly exponent: RationalLaurentPolynomial;
}

/** The value on the requested group, with the restriction test at the actual dual point. */
export interface SpecializedVectorSpinCharacter extends SpecializedOrthogonalCharacterExpression {
  /** GSpin always gives an individual row. On Spin, a split gives both members together. */
  readonly kind: 'individual' | 'pair-sum';
  /** Whether the associated GSpin row splits on Spin. */
  readonly splits: boolean;
  /** Present for a split, in the order of the free SO factors. */
  readonly negationPermutation?: readonly number[];
  /** Degree of each member on Spin. The inherited degree belongs to the displayed value. */
  readonly spinConstituentDegree: bigint;
  /** Phase of N in turns. Either half of this phase gives the same vector-sector value. */
  readonly norm: Rational;
  /** The same value with phases resolved and powers of q still formal. */
  readonly polynomial: CyclotomicHalfPolynomial;
}

function restriction(source: OrthogonalCharacterExpression, odd: boolean): VectorSpinRestriction {
  const fixed = vectorFixedMatch(odd, source.character);
  if (fixed === 'different') {
    return Object.freeze({ kind: 'individual', fixed, orbits: Object.freeze([]) });
  }
  const { factors } = source.character;
  const orbits = factors.map(({ degree, sign, partition }, coordinate) => {
    const modulus = source.characterCoordinates[coordinate].modulus;
    const partners = factors.flatMap((f, i) => {
      if (f.degree === degree && f.sign === sign && f.partition.join() === partition.join()) {
        return [i];
      }
      return [];
    });
    return Object.freeze({
      coordinate,
      degree,
      modulus,
      halfModulus: new RationalLaurentPolynomial(modulus, 2),
      partners: Object.freeze(partners),
      excludeOrderFour: fixed === 'degenerate' && partition.reduce((a, b) => a + b, 0) % 2 !== 0,
    });
  });
  let kind: VectorSpinRestriction['kind'] = 'conditional';
  if (orbits.length === 0) {
    kind = 'pair-sum';
  }
  return Object.freeze({ kind, fixed, orbits: Object.freeze(orbits) });
}

function checkNorm(
  condition: VectorSpinNormCondition,
  norm: SymbolicElement,
  fieldSize: bigint,
  values: ReadonlyMap<string, Rational>,
): Rational {
  const phase = eigenvaluePhase(norm.expression, fieldSize, values);
  // Compare η(N) to the vector spinor norm in turns. The two sign bits
  // contribute a half-turn exactly when they disagree.
  const exponent = condition.exponent.evaluate(fieldSize).toBigInt();
  let expected = prescribedPhase(condition.powers, fieldSize, values);
  if ((condition.sign === -1) !== negativeQuadraticSign(fieldSize, condition.quadraticMinusOne)) {
    expected = expected.add(new Rational(1, 2));
  }
  if (phase.mul(exponent).sub(expected).denominator !== 1n) {
    throw new RangeError('The Clifford norm must have the square class of the vector spinor norm');
  }
  return phase;
}

/** Symbolic inflation and norm twist of an odd-field SO character, or its Spin restriction. */
export class VectorSpinCharacterExpression {
  readonly source: OrthogonalCharacterExpression;
  readonly target: 'Spin' | 'GSpin';
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
  readonly coveringSign = 1 as const;
  /** Status on the requested group before evaluating the dual residues. */
  readonly kind: VectorSpinRestriction['kind'];
  readonly restriction: VectorSpinRestriction;
  readonly norm: SymbolicElement;
  readonly normCondition: VectorSpinNormCondition;
  readonly character: OrthogonalCharacterExpression['character'];
  readonly parameter: OrthogonalCharacterExpression['parameter'];
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly characterConditions: OrthogonalCharacterExpression['characterConditions'];
  readonly conditions: OrthogonalCharacterExpression['conditions'];
  readonly terms: readonly OrthogonalCharacterTerm[];
  readonly degree: OrthogonalCharacterExpression['degree'];

  /** Keep the marked SO projection and optionally adjoin an independent norm character.
   * @throws RangeError for a different characteristic, a plane or incompatible norm data. */
  constructor(source: OrthogonalCharacterExpression, twist?: VectorSpinTwist) {
    if (!(source instanceof OrthogonalCharacterExpression)) {
      throw new RangeError('Use an SO expression in odd characteristic');
    }
    const frame = orthogonalCharacterDomain(source.coset ?? source.group, source.parameter);
    this.dimension = 2 * frame.rank + Number(!frame.even);
    if (this.dimension < 3) {
      throw new RangeError('Use a vector dimension of at least three');
    }
    this.source = source;
    this.form = frame.form;
    this.character = source.character;
    this.parameter = source.parameter;
    this.degree = source.degree;
    this.characterConditions = source.characterConditions;
    this.conditions = source.conditions;
    this.normCondition = Object.freeze({
      ...orthogonalSpinorPhase(source.parameter, true),
      exponent: new RationalLaurentPolynomial(q.sub(1), 2),
    });
    this.restriction = restriction(source, !frame.even);
    if (twist === undefined) {
      this.target = 'Spin';
      this.kind = this.restriction.kind;
      this.norm = symbolicConstant(1);
      this.characterCoordinates = source.characterCoordinates;
      this.terms = source.terms;
    } else {
      this.target = 'GSpin';
      this.kind = 'individual';
      this.norm = immutableElement(twist.norm);
      if (this.norm.field.degree !== 1) {
        throw new RangeError('The Clifford norm must belong to the base field');
      }
      this.characterCoordinates = scalarCoordinates(source.characterCoordinates, [
        twist.normCharacter,
      ]);
      this.terms = orthogonalSourceTerms([source], source.terms.length, this.norm);
    }
    Object.freeze(this);
  }

  #resolve(options: DeligneLusztigExpressionSpecialization) {
    const elements = this.parameter.cycles.map((c) => c.element);
    const { q: fieldSize, values } = validatedEigenvalues(
      [...elements, this.norm],
      this.conditions,
      options,
    );
    const norm = checkNorm(this.normCondition, this.norm, fieldSize, values);
    const exponents = characterExponents(this, fieldSize, options);
    return { fieldSize, values, norm, exponents };
  }

  /** Check the SO projection, norm and dual orbits even on a zero column.
   * @returns An exact value and the same expression with only phases resolved.
   * @throws RangeError for incompatible class, Clifford norm or dual residues. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedVectorSpinCharacter {
    const { fieldSize, values, norm, exponents } = this.#resolve(options);
    const permutation = vectorNegation(
      fieldSize,
      this.dimension % 2 !== 0,
      this.character,
      exponents.slice(0, this.character.factors.length),
    );
    const result = evaluateOrthogonalCharacter(this, fieldSize, values, exponents);
    const extra: { negationPermutation?: readonly number[] } = {};
    let kind: SpecializedVectorSpinCharacter['kind'] = 'individual';
    let spinConstituentDegree = result.degree;
    if (permutation !== undefined) {
      extra.negationPermutation = permutation;
      spinConstituentDegree /= 2n;
      if (this.target === 'Spin') {
        kind = 'pair-sum';
      }
    }
    return Object.freeze({
      ...result,
      ...extra,
      kind,
      splits: permutation !== undefined,
      norm,
      spinConstituentDegree,
      polynomial: pairedPhasePolynomial(this.terms, result),
    });
  }

  /** Resolve only phases in the returned polynomial. For a split Spin restriction
   * this is the pair sum. Use specialize to inspect the resolved restriction type.
   * @throws RangeError for incompatible class, Clifford norm or dual residues. */
  polynomialValue(options: DeligneLusztigExpressionSpecialization): CyclotomicHalfPolynomial {
    const { fieldSize, values, exponents } = this.#resolve(options);
    return characterPhasePolynomial(this.terms, fieldSize, values, exponents);
  }
}

/** Construct a vector-sector Spin restriction or an individual GSpin norm twist at formal q.
 * @param source An odd-characteristic SO formula in its actual vector frame.
 * @param twist For GSpin, give the Clifford norm and the name of its character.
 * Omit it for Spin. The last exponent k on GSpin contributes N^k.
 * @example
 * const source = orthogonalCharacterExpression(rootdatum('so',3),
 *   { factors: [], residual: {rank:1,characterIndex:1} },
 *   {kind:'odd-orthogonal',stratum:'semisimple-cycles',cycles:[],plusOne:{rank:1}});
 * const row = vectorSpinCharacterExpression(source);
 * row.kind; // 'individual'
 */
export function vectorSpinCharacterExpression(
  source: OrthogonalCharacterExpression,
  twist?: VectorSpinTwist,
): VectorSpinCharacterExpression {
  return new VectorSpinCharacterExpression(source, twist);
}
