import type { Word } from '../../coxeter/Coxeter.js';
import type { Rational } from '../../algebra/Rational.js';
import type { KazhdanLusztigBasis } from '../KazhdanLusztigBasis.js';
import type { WeylCharacterRow, WeylCharacterTable, WeylTableIndex } from '../weyl/Types.js';
import type { AsymptoticHeckeAlgebra } from './Algebra.js';
import type { AsymptoticHeckeElement } from './Element.js';

/** Integral coefficient ring of the asymptotic based algebra. */
export type AsymptoticScalar = number | bigint;
/** One canonical t-word coefficient, in the original cell enumeration order. */
export interface AsymptoticTerm {
  readonly word: Word;
  readonly coefficient: bigint;
}
/** Group words are reduced and duplicates combined on input. */
export interface AsymptoticTermInput {
  readonly word: Word;
  readonly coefficient: AsymptoticScalar;
}
/** Bound the complete finite scan before any structure-constant arithmetic. */
export interface AsymptoticHeckeOptions {
  /** Maximum ordered basis pairs. Default 10000; this is not a rank bound. */
  readonly maximumProducts?: number | bigint;
}
/** A two-sided cell block, selected by a representative, with its central unit. */
export interface AsymptoticHeckeCell {
  readonly algebra: AsymptoticHeckeAlgebra;
  readonly words: readonly Word[];
  readonly a: number;
  readonly one: AsymptoticHeckeElement;
}
/** Generic-degree endpoints with q=v^2; Schur v-exponents are divided by two.
 * These are character invariants, not the element function a(w). */
export interface HeckeCharacterAInvariants extends WeylCharacterRow {
  readonly a: number;
  readonly A: number;
  /** Coefficient of the least v-power in the standard-trace Schur element. */
  readonly leadingSchurCoefficient: Rational;
}
/** Coefficient on a native ordinary irreducible in ca_w or A_w. */
export interface LusztigVirtualCoefficient extends WeylCharacterRow {
  readonly coefficient: bigint;
}
/** Indexed virtual-character vector, not a class-value table or scalar a(w). */
export interface LusztigVirtualCharacter {
  readonly parent: HeckeCharacterAsymptotics;
  readonly word: Word;
  readonly kind: 'a' | 'A';
  /** Return the exact coefficient of one native irreducible row. */
  coefficient(row: WeylTableIndex): bigint;
  /** Iterate all coefficients in native row order, including zeros. */
  entries(): Generator<LusztigVirtualCoefficient, void, undefined>;
}
/** Existing positive weighted generic models with native ordinary row labels. */
export interface HeckeCharacterAsymptotics {
  readonly basis: KazhdanLusztigBasis;
  readonly ordinary: WeylCharacterTable;
  /** Select a native row and its Schur endpoints without enumerating the axis. */
  row(index: WeylTableIndex): HeckeCharacterAInvariants;
  /** Pinned ca_w coefficients; equal weights per irreducible component. */
  lusztigaw(word: Word): Promise<LusztigVirtualCharacter>;
  /** Pinned A_w coefficients; equal weights per irreducible component. */
  lusztigAw(word: Word): Promise<LusztigVirtualCharacter>;
}
/** Budget inherited by the existing sparse generic trace reduction. */
export interface HeckeCharacterAsymptoticsOptions {
  readonly maxTraceStates?: number | bigint;
}
