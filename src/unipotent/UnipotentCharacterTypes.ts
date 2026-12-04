import type { Matrix } from '../algebra/Matrix.js';
import type { Rational } from '../algebra/Rational.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';

/** An exact root of unity exp(2*pi*i*exponent/order), without a floating-point embedding. */
export interface RootOfUnity {
  /** Minimal positive multiplicative order; one represents the trivial root. */
  readonly order: number;
  /** Reduced exponent in [0, order), coprime to order unless order is one. */
  readonly exponent: number;
}

/** Partition parameter for a split or unitary type A character, including [1] for a torus. */
export interface PartitionCharacterParameter {
  /** Discriminant identifying the family parameter convention. */
  readonly kind: 'partition';
  /** Decreasing parts of a partition of semisimpleRank+1. */
  readonly parts: readonly number[];
}

/** Family parameter attached to a character; this stage implements partition parameters. */
export type UnipotentCharacterParameter = PartitionCharacterParameter;

/** One unipotent character in CHEVIE order, with exact generic degree data. */
export interface UnipotentCharacter {
  /** CHEVIE character label; multidigit partition parts use parentheses, for example (10,1). */
  readonly name: string;
  /** Family parameter in the convention selected by kind. */
  readonly parameter: UnipotentCharacterParameter;
  /** Generic character degree in q, retaining exact rational coefficients. */
  readonly degree: ValuePolynomial;
  /** Signed fake-degree polynomial in CHEVIE's almost-character indexing and preferred Frobenius extension. */
  readonly fakeDegree: ValuePolynomial;
  /** Lowest exponent of the nonzero generic degree, Lusztig's a-value. */
  readonly a: number;
  /** Highest exponent of the generic degree, Lusztig's A-value. */
  readonly A: number;
  /** Root-of-unity part of the normalized Frobenius eigenvalue. */
  readonly frobeniusEigenvalue: RootOfUnity;
}

/** A Harish–Chandra series indexed by characters of its relative Weyl group. */
export interface UnipotentHarishChandraSeries {
  /** Rank of the relative Weyl group, excluding the central torus. */
  readonly relativeRank: number;
  /** Cartan matrix in the relative group's canonical numbering. */
  readonly relativeCartan: Matrix;
  /** Nonidentity Frobenius permutation of relative simple roots; omission means the identity. */
  readonly relativeFrobenius?: readonly number[];
  /** Zero-based simple-root indices of the cuspidal Levi in the input datum. */
  readonly levi: readonly number[];
  /** Global zero-based character indices, in relative Weyl-character order. */
  readonly characterIndices: readonly number[];
  /** Exponents a_s of relative Hecke parameters q^a_s; empty when the almost series has no parameter data. */
  readonly parameterExponents: readonly number[];
  /** Name of the inducing cuspidal character; Id for the principal series. */
  readonly cuspidalName: string;
  /** Normalized Frobenius eigenvalue of the inducing cuspidal character. */
  readonly frobeniusEigenvalue: RootOfUnity;
}

/** A Lusztig family and its exact rational Fourier block. */
export interface UnipotentCharacterFamily {
  /** CHEVIE family identifier, such as C_1 or C'_1 for a signed singleton. */
  readonly name: string;
  /** Global zero-based character indices specifying the Fourier row and column order. */
  readonly characterIndices: readonly number[];
  /** Family-local character labels, parallel to characterIndices. */
  readonly labels: readonly string[];
  /** Fourier matrix over Q, with exact Rational entries. */
  readonly fourier: readonly (readonly Rational[])[];
  /** Global index of the special character, not its position within this family. */
  readonly specialCharacter: number;
  /** Global index of the cospecial character. */
  readonly cospecialCharacter: number;
}

/** Family-specific character data, independent of class and Green-table capabilities. */
export interface UnipotentCharacterProvider {
  readonly characters: readonly UnipotentCharacter[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];
}
