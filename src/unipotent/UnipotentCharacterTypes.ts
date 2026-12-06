import type { Bipartition, ClassicalSymbol } from './classical/characters/ClassicalSymbols.js';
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

/** Two-row symbol parameter for a classical unipotent character, normalized by ClassicalSymbol. */
export interface SymbolCharacterParameter {
  /** Discriminant selecting the normalized classical-symbol convention. */
  readonly kind: 'symbol';
  /** Immutable increasing rows, normalized by simultaneous shifts.
   * A periodic D pair has symbol.degeneracy 0 or 1; row-only toJSON() omits that index. */
  readonly symbol: ClassicalSymbol;
}

/** Actual Harish–Chandra parameter for a named exceptional character in CHEVIE relative-group order. */
export interface HarishChandraCharacterParameter {
  /** Discriminant selecting an inducing cuspidal character and a relative Weyl character. */
  readonly kind: 'harishChandra';
  /** Inducing label, matching harishChandraSeries; Id normalizes CHEVIE's empty principal label. */
  readonly cuspidalName: string;
  /** Relative exceptional/dihedral label [dimension, b] or [dimension, b, primeIndex];
   * an A1 series uses its partition and a rank-zero character uses [1]. */
  readonly relativeParameter: readonly number[];
}

/** A character induced from a cuspidal Levi with a signed-permutation relative Weyl group. */
export interface HarishChandraBipartitionCharacterParameter {
  /** Discriminant retaining the two relative partitions independently of numeric Carter parameters. */
  readonly kind: 'harishChandraBipartition';
  /** Inducing cuspidal label, matching the actual Harish–Chandra series. */
  readonly cuspidalName: string;
  /** Positive and negative partitions in literal relative Weyl-character order; F4 uses B2. */
  readonly relativeParameter: Bipartition;
}

/** Factor character parameters of a certified direct product, in factor order. */
export interface ProductCharacterParameter {
  /** Discriminant selecting the tensor parameter convention. */
  readonly kind: 'product';
  /** Each factor retains its original partition, symbol or induction parameter. */
  readonly factors: readonly UnipotentCharacterParameter[];
}

/** Discriminated global parameter; narrow kind before reading family-specific parameter fields. */
export type UnipotentCharacterParameter =
  | ProductCharacterParameter
  | PartitionCharacterParameter
  | SymbolCharacterParameter
  | HarishChandraCharacterParameter
  | HarishChandraBipartitionCharacterParameter;

/** One unipotent character in CHEVIE order, with exact generic degree data. */
export interface UnipotentCharacter<
  Parameter extends UnipotentCharacterParameter = UnipotentCharacterParameter,
> {
  /** CHEVIE character label; multidigit partition parts use parentheses, for example (10,1). */
  readonly name: string;
  /** Family parameter in the convention selected by kind. */
  readonly parameter: Parameter;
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
  /** Exponents a_s of relative Hecke parameters q^a_s; empty for an almost series without parameter data.
   * CHEVIE's stored cuspidal [defect] parameter is retained even at relative rank zero. */
  readonly parameterExponents: readonly number[];
  /** Name of the inducing cuspidal character; Id for the principal series. */
  readonly cuspidalName: string;
  /** Normalized Frobenius eigenvalue of the inducing cuspidal character. */
  readonly frobeniusEigenvalue: RootOfUnity;
}

/** A Lusztig family and its exact rational Fourier block. */
export interface UnipotentCharacterFamily {
  /** CHEVIE family display name. Periodic D singleton families can share it;
   * characterIndices distinguish those families. */
  readonly name: string;
  /** Global zero-based character indices specifying the Fourier row and column order. */
  readonly characterIndices: readonly number[];
  /** Family-local character labels, parallel to characterIndices. */
  readonly labels: readonly string[];
  /** Fourier matrix over Q, with exact Rational entries in literal CHEVIE orientation.
   * With fake degrees in almost-character slots, generic degrees use D=S^T f;
   * order-two D blocks need not be symmetric. */
  readonly fourier: readonly (readonly Rational[])[];
  /** Global index of the special character, not its position within this family. */
  readonly specialCharacter: number;
  /** Global index of the cospecial character. */
  readonly cospecialCharacter: number;
}

/** Family-specific character data, independent of class and Green-table capabilities. */
export interface UnipotentCharacterProvider<
  Parameter extends UnipotentCharacterParameter = UnipotentCharacterParameter,
> {
  readonly characters: readonly UnipotentCharacter<Parameter>[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];
}
