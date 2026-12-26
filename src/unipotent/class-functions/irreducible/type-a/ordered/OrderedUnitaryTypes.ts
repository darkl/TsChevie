import type { Rational } from '../../../../../algebra/Rational.js';
import type { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { UnitaryCharacterExpression } from '../UnitaryCharacter.js';
import type { CompressedLinearCoordinate } from './OrderedLinearTypes.js';
import type { LinearCharacterTerm } from '../LinearCharacterTypes.js';
import type { SpecializedDeterminantJordanClass } from '../../../catalogs/DeterminantClassLabels.js';

/** Cyclic row ordering in the regular-datum convention of docs/unitary-clifford-traces.md. */
export interface OrderedUnitaryConstituent {
  /** Full order h of the GU row's determinant self-twist stabilizer. */
  readonly order: number;
  /** Index j of the eigenspace with eigenvalue exp(2*pi*i*j/h). */
  readonly index: number;
  /** Translation by 1/h on dual slots in factor order then inverse-Frobenius order. */
  readonly determinantPermutation: readonly number[];
  /** Determinant exponent of the Hermitian cut of the supplied class origin, modulo h.
   * Zero selects the origin whose r-cut is SU-conjugate to the fixed regular frame's r-cut.
   * An externally supplied matrix origin needs its isometry determinant, as in (4) of the guide. */
  readonly originPower: number;
  /** Square class scaling the absolute-trace additive character. Omission selects scale one.
   * Only a possible middle quadratic Gauss sum depends on this choice. */
  readonly additiveCharacterSquareClass?: 1 | -1;
}

/** Remaining finite-field factors after extracting the polynomial part of the regular trace.
 * The first factor is alpha(-1)^minusOnePower for any order-d generator of the determinant character.
 * The second, when selected, is the quadratic Gauss sum for the specified additive character. */
export interface UnitaryRegularScalar {
  readonly kind: 'unitary-regular-scalar';
  readonly order: number;
  readonly minusOnePower: 0 | 1;
  readonly quadraticGauss: boolean;
}

/** One divisor of the cyclic Fourier sum, with a smaller GU expression and signed residue transport. */
export interface OrderedUnitaryComponent {
  readonly order: number;
  readonly coefficient: RationalLaurentPolynomial;
  readonly regularScalar?: UnitaryRegularScalar;
  readonly source: UnitaryCharacterExpression;
  readonly coordinates: readonly CompressedLinearCoordinate[];
}

/** A polynomial coefficient, formal GU character arguments and any unevaluated finite-field scalar. */
export interface OrderedUnitaryTerm extends LinearCharacterTerm {
  readonly order: number;
  readonly regularScalar?: UnitaryRegularScalar;
}

/** Exact individual SU or PSU value with the original rational determinant-fibre labels. */
export interface SpecializedOrderedUnitaryCharacter extends SpecializedDeterminantJordanClass {
  readonly value: CyclotomicNumber;
  readonly degree: Rational;
  readonly terms: readonly {
    readonly order: number;
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly regularScalar: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}
