import type { Rational } from '../../../algebra/Rational.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type {
  UnipotentCharacter,
  SymbolCharacterParameter,
} from '../../UnipotentCharacterTypes.js';
import type { SymplecticSelfDualPrimaryType } from '../catalogs/SymplecticClassTypes.js';

/** One nonzero symplectic eigenspace, using the existing odd-characteristic Sp labels. */
export type SymplecticInvolutionBlock = Pick<
  SymplecticSelfDualPrimaryType,
  'rank' | 'unipotentLabel'
>;

/** A supplied mixed class X perpendicular to -Y in odd characteristic. Both ranks are positive. */
export interface SymplecticInvolutionParameter {
  readonly kind: 'symplectic-involution';
  /** Rational unipotent class on the +1 eigenspace. */
  readonly plus: SymplecticInvolutionBlock;
  /** Rational unipotent class on the -1 eigenspace. */
  readonly minus: SymplecticInvolutionBlock;
}

/** Field hypotheses for a symbolic irreducible value, independently of its polynomial. */
export type UnipotentCharacterValueCondition =
  | { readonly kind: 'characteristic-not'; readonly prime: 2 }
  | { readonly kind: 'characteristic-is'; readonly prime: 2 }
  | { readonly kind: 'field-size-greater-than'; readonly bound: number };

/** Requested set of unipotent rows on the supported mixed stratum. */
export interface UnipotentCharacterValueOptions {
  /** Legacy involutions default to four-symbols; supplied Jordan classes default to all rows. */
  readonly scope?: 'four-symbols' | 'all';
  /** Infer from named self-dual labels, or select explicitly; omission otherwise means odd characteristic. */
  readonly characteristic?: 0 | 2;
}

/** The supplied rational mixed-class tuple, retaining both eigenspace ranks and labels. */
export interface UnipotentInvolutionOrbit {
  readonly representatives: readonly (readonly [
    SymplecticInvolutionBlock,
    SymplecticInvolutionBlock,
  ])[];
}

/** Exact finite-field values in the same character and almost-character order as the symbolic record. */
export interface NumericUnipotentCharacterValues {
  readonly fieldSize: bigint;
  readonly scalar: readonly bigint[];
  readonly uniform: readonly Rational[];
}

/** Public immutable data for actual irreducible values on a supplied mixed class. */
export interface UnipotentCharacterValueData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Actual unipotent characters with their original symbol and degree metadata. */
  readonly characters: readonly UnipotentCharacter<SymbolCharacterParameter>[];
  /** Indices in the input group's standalone unipotent character catalog. */
  readonly characterIndices: readonly number[];
  /** Actual values, including every certified nonuniform column. */
  readonly scalar: readonly ValuePolynomial[];
  /** Orthogonal projection onto torus Deligne-Lusztig characters, in the same row order. */
  readonly uniform: readonly ValuePolynomial[];
  /** Full Fourier columns, parallel to characters and characterIndices. */
  readonly almost: readonly ValuePolynomial[];
  readonly classOrbit: UnipotentInvolutionOrbit;
  readonly conditions: readonly UnipotentCharacterValueCondition[];
}
