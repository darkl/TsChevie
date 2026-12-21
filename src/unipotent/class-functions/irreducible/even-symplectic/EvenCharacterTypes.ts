import type { SymplecticMultiplierBranch } from '../SymplecticValueForms.js';
import type { SymplecticJordanValueData } from '../odd-symplectic/OddTypes.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import type {
  DeligneLusztigExpressionTerm,
  EigenvalueExpression,
} from '../../symbolic/ExpressionTypes.js';

/** A central-dual GL_m(q^d) or U_m(q^d) factor, with its unipotent partition. */
export interface SymplecticCharacterFactor {
  readonly degree: number;
  readonly sign: 1 | -1;
  readonly partition: readonly number[];
  /** Name of its determinant character. On even-field similitudes it acts on the isometry g/sqrt(mu). */
  readonly character: string;
}

/** Projected −1 space of dimension 2*rank in the connected dual of a similitude form. */
export interface SymplecticOrthogonalCharacter {
  readonly rank: number;
  /** Witt sign of the orthogonal factor. +1 selects SO+, −1 selects SO−. */
  readonly sign: 1 | -1;
  /** Zero-based ordinary unipotent index in unipotentCharacters(rootdatum('so' or 'so-', 2*rank)). */
  readonly characterIndex: number;
}

/** Jordan parameter in odd characteristic or the characteristic-two Levi series. */
export interface SymplecticJordanCharacter {
  /** Zero selects odd characteristic. Omission preserves the characteristic-two convention. */
  readonly characteristic?: 0 | 2;
  /** Use an Sp lift of the finite image PSp. Only odd fields require a central sign check. */
  readonly descent?: 'psp';
  /**
   * Name the shared multiplier character, appended once after the determinants.
   * In characteristic two this is an independent character of F_q^* on GSp
   * and must be trivial on PGSp. Omission fixes its exponent at zero.
   */
  readonly multiplierCharacter?: string;
  /** Unipotent row of Sp_(2r), indexed by unipotentCharacters(rootdatum('sp',2*r)). */
  readonly residual?: { readonly rank: number; readonly characterIndex: number };
  /** Odd GSp/PGSp only. Nonuniform symbols use the ordered Sp pair on the square coset. */
  readonly orthogonal?: SymplecticOrthogonalCharacter;
  readonly factors: readonly SymplecticCharacterFactor[];
}

/** A determinant-character coordinate, with no choice of q or residue. */
export interface SymplecticCharacterCoordinate {
  readonly name: string;
  readonly degree: number;
  readonly sign: 1 | -1;
  /** Order on the isometry kernel, or the full order for a pure multiplier. */
  readonly modulus: LaurentPolynomial;
  /** If present, modulus times this generator equals multiplierPower times the common multiplier generator. */
  readonly multiplierPower?: number;
}

/** Inspectable conditions for the marked dual centralizer and scalar descent. */
export type SymplecticCharacterCondition =
  | { readonly kind: 'nontrivial-character'; readonly coordinate: number }
  | {
      readonly kind: 'full-reciprocal-orbit' | 'full-or-isolated-quadratic';
      readonly coordinate: number;
      readonly degree: number;
      readonly sign: 1 | -1;
    }
  | {
      readonly kind: 'scalar-trivial';
      readonly weights: readonly number[];
      /** Add this fixed exponent to the dot product before reducing modulo the scalar order. */
      readonly offset?: ValuePolynomial;
      readonly modulus: LaurentPolynomial;
    }
  | { readonly kind: 'distinct-dual-orbits'; readonly left: number; readonly right: number };

/** A fixed character power in the common calibrated eigenvalue chart, independent of the free exponents. */
export interface OrthogonalCharacterPower {
  readonly argument: EigenvalueExpression;
  /** Integer-valued on odd prime powers, e.g. (q^d − sign)/2. */
  readonly exponent: ValuePolynomial;
}

/** A full ordinary irreducible contribution, including nonuniform unipotent terms. */
export interface SymplecticCharacterTerm {
  /** When present, take this term only on the indicated odd field residue modulo four. */
  readonly qMod4?: 1 | 3;
  readonly coefficient: ValuePolynomial;
  readonly theta: DeligneLusztigExpressionTerm['theta'];
  /** Multiply theta by these prescribed powers of the torus coordinates. */
  readonly orthogonalPhase?: readonly OrthogonalCharacterPower[];
}

/** Exact values after the separate field, class and dual-character conditions pass. */
export interface SpecializedSymplecticCharacterExpression {
  readonly fieldSize: bigint;
  readonly value: CyclotomicNumber;
  readonly terms: readonly {
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}

/**
 * Domain of the ordered-pair calculation. Nonsquare multipliers give zero
 * for all odd q after checking character descent and the class conditions.
 */
export interface SymplecticSquareRestriction {
  /** The supplied class may leave the multiplier square class open. */
  readonly multiplierSquareClass: SymplecticMultiplierBranch;
  /** Exclusive lower bound. Zero means no extra field-size condition beyond oddness. */
  readonly qGreaterThan: number;
}

/** Retained public data for a q-symbolic ordinary character value. */
export interface SymplecticCharacterExpressionData
  extends Pick<
    SymplecticJordanValueData,
    'projectiveParameter' | 'classInfo' | 'selfDualUnipotentOrbit'
  > {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: SymplecticJordanCharacter;
  readonly parameter: SymplecticSemisimpleCycleParameter;
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: readonly SymplecticCharacterCoordinate[];
  readonly characterConditions: readonly SymplecticCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  /** Present on nonuniform orthogonal rows. Terms apply on square multipliers only. */
  readonly squareRestriction?: SymplecticSquareRestriction;
  readonly terms: readonly SymplecticCharacterTerm[];
}

/** One rational type-A factor in a canonical mixed centralizer or inducing Levi. */
export interface EvenLeviFactor {
  readonly size: number;
  readonly degree: number;
  readonly sign: 1 | -1;
}
