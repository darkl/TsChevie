import type {
  IndexedHeckeRepresentation,
  HeckeRepresentationColumn,
  HeckeRepresentationMatrix,
} from '../representation/Types.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { MultivariateInput } from '../../algebra/MultivariateTypes.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeElement } from '../HeckeElement.js';
import type { HeckeNormalization, KazhdanLusztigConvention } from '../KazhdanLusztigTypes.js';
import type { AsymptoticLaurentElement } from './LaurentElement.js';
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
/** Budget for distinct requested J products. Enumeration and cell actions are separate. */
export interface AsymptoticHeckeOptions {
  /** Maximum distinct evaluated ordered pairs, shared by all parabolic reducers.
   * Default 10000. Cached pairs and P8-incompatible pairs do not spend it.
   * a-values and units require cell metadata but no product-budget allowance. */
  readonly maximumProducts?: number | bigint;
}
/** A two-sided cell block, selected by a representative, with its central unit. */
export interface AsymptoticHeckeCell {
  readonly algebra: AsymptoticHeckeAlgebra;
  /** Zero-based position in algebra.cells.twoSidedCells, by least word. */
  readonly index: number;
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

/** Inputs to arithmetic in the Laurent extension; integral elements are lifted. */
export type AsymptoticLaurentInput =
  | AsymptoticLaurentElement
  | AsymptoticHeckeElement
  | MultivariateInput;
/** One coordinate of Q[v,v^-1]⊗J, in the weighted parent's fixed variable. */
export interface AsymptoticLaurentTerm {
  readonly word: Word;
  readonly coefficient: MultivariateLaurentPolynomial;
}
/** Input coordinates combine duplicate group labels and accept exact rational scalars. */
export interface AsymptoticLaurentTermInput {
  readonly word: Word;
  readonly coefficient: MultivariateInput;
}
/** Source basis labels; cprime-dagger denotes (C'_w)^dagger, not native C_w. */
export type LusztigSourceBasis = HeckeNormalization | KazhdanLusztigConvention | 'cprime-dagger';
/** The full parent cell data is required, even for images of simple generators. */
export interface LusztigHomomorphismOptions {
  /** Maximum enumerated parent order before requesting any cells. Default 100.
   * This is a computational bound, not a restriction on q or a theorem hypothesis. */
  readonly maximumElements?: number | bigint;
}
/** Revised Lusztig (2014), Theorem 18.9: phi((C'_x)^dagger)
 * =sum_(d,z:a(d)=a(z)) h'_(x,d,z) n_d t_z. Coefficients remain Laurent polynomials. */
export interface LusztigHomomorphism {
  readonly source: HeckeAlgebra;
  readonly basis: KazhdanLusztigBasis;
  readonly target: AsymptoticHeckeAlgebra;
  readonly zero: AsymptoticLaurentElement;
  /** Full signed unit in the Laurent extension; computed only on access. */
  readonly one: AsymptoticLaurentElement;
  /** Image of a written T-product or a same-parent Hecke element. Word order is retained. */
  apply(input: Word | HeckeElement): AsymptoticLaurentElement;
  /** Image of a basis label at a group element (the word is reduced first).
   * Default standard is the ambient T_w. Normalized denotes v^-L(w)T_w in
   * standard mode. C, C-prime and dagger C-prime use projected columns. */
  basisImage(word: Word, convention?: LusztigSourceBasis): AsymptoticLaurentElement;
  /** Image of one ambient generator, with the original ordered quadratic roots. */
  generatorImage(s: number): AsymptoticLaurentElement;
}

/** A based J label or a linear combination in this parent. Words are group
 * labels, not products of simple-generator based elements. */
export type AsymptoticModuleInput = Word | AsymptoticHeckeElement | AsymptoticLaurentElement;
/** Generic row metadata with its actual ordered ordinary specialization.
 * The two G2 degree-two rows can exchange under the native determinant root. */
export interface AsymptoticCharacterRow extends HeckeCharacterAInvariants {
  readonly specialization: WeylCharacterRow;
}
/** Exact J character, on the based ring rather than Weyl conjugacy classes. */
export interface AsymptoticCharacter extends AsymptoticCharacterRow {
  readonly table: AsymptoticCharacterTable;
  /** Integer trace on t_w; the input word is reduced as a group label. */
  value(word: Word): bigint;
  /** Linear trace, extended to the parent's fixed Laurent coefficient ring. */
  trace(input: AsymptoticModuleInput): MultivariateLaurentPolynomial;
}
/** A rational J model, extended linearly to Q[v,v^-1]. Its traces are computed
 * from actual columns, independently of the character's leading trace formula. */
export interface AsymptoticRepresentation {
  readonly algebra: AsymptoticHeckeAlgebra;
  readonly dimension: number;
  readonly character: AsymptoticCharacter;
  /** Existing generic indexed model; its native root convention is preserved
   * before evaluating generator columns at v=1. */
  readonly hecke: IndexedHeckeRepresentation;
  /** Exact sparse target rows for a source index, without a dense allocation. */
  column(input: AsymptoticModuleInput, source: number): HeckeRepresentationColumn;
  /** Explicit dense request, in the same row-target/column-source order. */
  matrix(input: AsymptoticModuleInput): HeckeRepresentationMatrix;
  /** Trace from matrix actions, never a character-table shortcut. */
  trace(input: AsymptoticModuleInput): MultivariateLaurentPolynomial;
}
/** Bounds for the existing trace reducer, Lusztig map and rational linear solve. */
export interface AsymptoticCharacterTableOptions
  extends LusztigHomomorphismOptions,
    HeckeCharacterAsymptoticsOptions {
  /** Maximum square size of the native basis change and each candidate
   * left-cell presentation. Default 10000. The degree is checked before
   * cell construction and each cell size before loading the indexed model.
   * This bounds individual systems, not aggregate storage or J products. */
  readonly maximumLinearEntries?: number | bigint;
}
/** Native generic labels and J basis columns, with on-demand characters/models.
 * Certified domains are inherited from J; the default parent order is 100. */
export interface AsymptoticCharacterTable {
  readonly algebra: AsymptoticHeckeAlgebra;
  readonly homomorphism: LusztigHomomorphism;
  readonly ordinary: WeylCharacterTable;
  readonly size: bigint;
  /** Native generic row and its explicitly verified ordinary specialization. */
  row(index: WeylTableIndex): AsymptoticCharacterRow;
  /** Iterate row metadata without constructing any models. */
  rows(): Generator<AsymptoticCharacterRow, void, undefined>;
  /** Exact integer trace on a based element t_w. */
  value(row: WeylTableIndex, word: Word): bigint;
  /** Select an indexed character, without constructing generator matrices. */
  character(row: WeylTableIndex): AsymptoticCharacter;
  /** Construct one rational model through phi_1, preserving the source basis. */
  representation(row: WeylTableIndex): Promise<AsymptoticRepresentation>;
}
