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
   * Default standard is the ambient T_w; normalized denotes v^-L(w)T_w in standard mode. */
  basisImage(word: Word, convention?: LusztigSourceBasis): AsymptoticLaurentElement;
  /** Image of one ambient generator, with the original ordered quadratic roots. */
  generatorImage(s: number): AsymptoticLaurentElement;
}
