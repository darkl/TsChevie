import type { Rational } from '../../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import type { GeneralLinearCharacterExpression } from '../GeneralLinearCharacter.js';
import type { LinearCharacterTerm } from '../LinearCharacterTypes.js';
import type { SpecializedDeterminantJordanClass } from '../../../catalogs/DeterminantClassLabels.js';

/** A q-free domain for the ordered constituents in the fixed Whittaker convention. */
export interface OrderedLinearConstituent {
  /** Exact number h of constituents of the supplied GL restriction. */
  readonly order: number;
  /** Eigenspace index j for the intertwiner normalized to be one on the Whittaker line. */
  readonly index: number;
  /** Translation by 1/h on the dual slots, expanded in factor order then Frobenius order. */
  readonly determinantPermutation: readonly number[];
  /** Exponent of the chosen class origin's unipotent Jordan-basis determinant, modulo h.
   * Supply zero for concatenated standard upper Jordan chains. */
  readonly originPower: number;
  /** Square class of c in psi(t)=exp(2*pi*i*Tr(c*t)/p); omission selects c=1.
   * Only this square class affects the product of all nontrivial order-d Gauss sums. */
  readonly additiveCharacterSquareClass?: 1 | -1;
}

/** Compressed geometric dual phase d*(step*q)^j*beta+(d-1)/2 in Q/Z, for GL or GU. */
export interface CompressedLinearCoordinate {
  readonly sourceCoordinate: number;
  readonly frobeniusPower: number;
  readonly power: number;
  readonly shift: Rational;
}

/** The product of the d-1 nontrivial order-d Gauss sums, raised to the indicated power. */
export interface LinearGaussProduct {
  readonly kind: 'gauss-product';
  readonly order: number;
  readonly power: number;
}

/** One divisor component of the cyclic Fourier formula, including its rational weight. */
export interface OrderedLinearComponent {
  readonly order: number;
  readonly coefficient: RationalLaurentPolynomial;
  readonly gauss?: LinearGaussProduct;
  readonly source: GeneralLinearCharacterExpression;
  readonly coordinates: readonly CompressedLinearCoordinate[];
}

/** A polynomial, a formal Gauss product and a theta monomial on the indicated compressed row. */
export interface OrderedLinearTerm extends LinearCharacterTerm {
  readonly order: number;
  readonly gauss?: LinearGaussProduct;
}

/** An ordered SL/PSL value, retaining the original relative rational-class labels. */
export interface SpecializedOrderedLinearCharacter extends SpecializedDeterminantJordanClass {
  readonly value: CyclotomicNumber;
  readonly degree: Rational;
  readonly terms: readonly {
    readonly order: number;
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly gauss: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}
