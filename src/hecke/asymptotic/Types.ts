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
/** Budget for distinct requested KL products; enumeration/cell actions are separate. */
export interface AsymptoticHeckeOptions {
  /** Maximum distinct evaluated ordered pairs, shared by all parabolic reducers.
   * Default 10000. Cached pairs and P8 cross-block zeros do not spend it.
   * a-values and units require cell metadata but no product-budget allowance. */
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
/** Positive weighted generic models with native labels. G2 labels retain the
 * provider's determinant-root branch, which can permute ordinary specializations. */
export interface HeckeCharacterAsymptotics {
  readonly basis: KazhdanLusztigBasis;
  readonly ordinary: WeylCharacterTable;
  /** Select a native row and its Schur endpoints without enumerating the axis. */
  row(index: WeylTableIndex): HeckeCharacterAInvariants;
  /** Pinned ca_w for equal weights; signed weighted leading-trace coefficients
   * on certified unequal dihedral/F4 factors. No positivity assertion there. */
  lusztigaw(word: Word): Promise<LusztigVirtualCharacter>;
  /** Pinned A_w for equal weights; the weighted top-trace extension on certified
   * unequal dihedral/F4 factors, using the same native root choices as row(). */
  lusztigAw(word: Word): Promise<LusztigVirtualCharacter>;
}
/** Budget inherited by the existing sparse generic trace reduction. */
export interface HeckeCharacterAsymptoticsOptions {
  readonly maxTraceStates?: number | bigint;
}
