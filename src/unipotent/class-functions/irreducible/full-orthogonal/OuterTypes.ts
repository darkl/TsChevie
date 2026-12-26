import type {
  SignedJordanCycle,
  OddOrthogonalPlusBlock,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../symbolic/SymbolicElementTypes.js';
import type { SignedMatchingBlock } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { OrthogonalBlockChoice } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { OrthogonalCharacterCore } from '../orthogonal/OrthogonalCharacterTypes.js';
import type { SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';

/** A determinant −1 class. Each fixed Jordan label uses its own odd SO frame. */
export interface OddFieldOrthogonalOuterClass {
  readonly kind: 'odd-field';
  /** Nonfixed GL/U primaries with their individual unipotent partitions. */
  readonly cycles: readonly SignedJordanCycle[];
  /** A space of dimension 2r+1, including a line at r=0. */
  readonly plusOne: OddOrthogonalPlusBlock;
  /** A space of dimension 2s+1, including a line at s=0. */
  readonly minusOne: OddOrthogonalPlusBlock;
  /** Quadratic character of (−1)^s det(B_−) for the chosen symmetric bilinear form B. */
  readonly minusDiscriminant: 1 | -1;
}

/**
 * One orthogonal summand on the 1-primary in characteristic two.
 * Cyclic V has one even Jordan block, paired W has two equal blocks.
 * The nonsplit W form is available only at odd length.
 */
export interface OrthogonalOuterSummand {
  readonly kind: 'cyclic' | 'paired';
  /** Size of each Jordan block on this summand. */
  readonly length: number;
  /** Witt form of this summand, including the two choices for an identity plane. */
  readonly form: 'split' | 'nonsplit';
}

/** A Dickson-odd class with the rational summands on its fixed primary. */
export interface EvenFieldOrthogonalOuterClass {
  readonly kind: 'even-field';
  /** Nonfixed GL/U primaries. Their complement has the unique remaining Witt sign. */
  readonly cycles: readonly SignedJordanCycle[];
  /** Explicit summands, or shorthands for [2,1^(2m−2)] and [2m]. */
  readonly fixed: 'reflection' | 'regular' | readonly OrthogonalOuterSummand[];
}

/** The two extensions of an invariant row, or induction of a noninvariant SO row. */
export type OrthogonalExtension = 1 | -1 | 'induced';

/** Fixed dual labels after replacing the negative-plane abbreviation. */
export interface OuterSymbols {
  readonly first: SymbolRows;
  readonly second: SymbolRows;
  readonly negative: OrthogonalCharacterCore | undefined;
  readonly firstDegenerate: boolean;
  readonly secondDegenerate: boolean;
  readonly induced: boolean;
}

/** Shared part of the class validation and matching data. */
interface ClassData {
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly linear: readonly SignedMatchingBlock[];
}

export interface OddFieldData extends ClassData {
  readonly parameter: OddFieldOrthogonalOuterClass;
  readonly plus: OrthogonalBlockChoice;
  readonly minus: OrthogonalBlockChoice;
}

export interface EvenFieldData extends ClassData {
  readonly parameter: EvenFieldOrthogonalOuterClass;
  readonly fixedRank: number;
  /** Witt form after removing all reciprocal primaries. */
  readonly fixedForm: OrthogonalOuterSummand['form'];
  readonly shape: 'reflection' | 'regular' | 'other';
}

export type OuterClassData = OddFieldData | EvenFieldData;
