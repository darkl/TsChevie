import type { MultivariateInput } from '../../algebra/MultivariateTypes.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeElement } from '../HeckeElement.js';
import type { HeckeFactorOptions } from '../characters/HeckeCharacterTypes.js';
import type { WeylTableIndex } from '../weyl/Types.js';
import type {
  WeylCosetTable,
  WeylCosetRow,
  WeylCosetColumn,
  WeylCosetParameter,
} from '../weyl/cosets/tables/Types.js';
import type { WeylPreferredLabel } from '../weyl/cosets/Types.js';
import type { CosetHeckeRepresentation } from '../representation/CosetAction.js';

/** One cycle's splitting, matrix-root and opposition normalization choices. */
export interface HeckeCosetFactorOptions extends HeckeFactorOptions {
  /** Physical r with r^2=-ab. Besides existing W-graph/splitting uses,
   * opposition uses v=r/(-b) for odd full-twist exponents. Triality uses r
   * in its sparse model. Its sign is separate from the fixed preferred
   * normalization. The default uses the existing monomial-root recognition. */
  readonly rootParameter?: MultivariateInput;
}
/** Root choices and a reduction budget for generic coset traces. */
export interface HeckeCosetOptions extends HeckeCosetFactorOptions {
  /** One root-choice record per component CYCLE, in the ordinary coset table's
   * factor order. Choices are shared by components in that cycle. */
  readonly factors?: readonly HeckeCosetFactorOptions[];
  /** Maximum newly visited reduction states and intermediate standard-basis
   * support per local reduction. Default 100000; known minimal values need no reduction. */
  readonly maxTraceStates?: number | bigint;
}
/** Preferred normalization on one cycle, separate from any splitting root. */
export interface HeckeCosetNormalization {
  readonly components: readonly number[];
  readonly family: WeylPreferredLabel['family'];
  readonly label: string;
  /** The fixed source sign, independent of the chosen square-root branch. */
  readonly preferredSign: 1 | -1;
  /** Scalar dividing the normalized longest-element action, or one. */
  readonly normalizingScalar: P;
  /** Exponent kappa of the normalized full twist Q^kappa, when used. */
  readonly fullTwistExponent: bigint | undefined;
  /** Physical r with r^2=-ab used for opposition or a triality model, when available. */
  readonly rootParameter: P | undefined;
}
/** Sparse actual matrices for the Hecke generators and the finite Phi action. */
export interface HeckeCosetRepresentation extends CosetHeckeRepresentation {
  readonly extension: HeckeCosetExtension;
}
/** Generic extension in a prescribed root/normalization domain. Its label
 * refers to the generic character and need not stay irreducible at specialization. */
export interface HeckeCosetExtension {
  readonly table: HeckeCosetTable;
  readonly row: WeylCosetRow;
  readonly normalizations: readonly HeckeCosetNormalization[];
  /** Trace of a written T-product or same-parent element followed by Phi.
   * Uses class polynomials and entrywise providers, independently of matrices. */
  trace(input: Word | HeckeElement): P;
  /** Construct sparse matrices only on request. Basis dimension must be safe. */
  model(): Promise<HeckeCosetRepresentation>;
}
/** Native ordinary coset axes with generic standard-lift traces. These are not
 * group class functions: Coxeter-conjugate T-words may have different traces. */
export interface HeckeCosetTable {
  readonly algebra: HeckeAlgebra;
  readonly coset: RootDatumCoset;
  readonly ordinary: WeylCosetTable;
  readonly size: bigint;
  /** Native preferred row and canonical ordinary-row link. */
  row(index: WeylTableIndex): WeylCosetRow;
  /** Native word lift; class size/order fields retain ordinary semantics. */
  column(index: WeylTableIndex): WeylCosetColumn;
  /** Locate a native preferred parameter. */
  rowIndex(parameter: WeylCosetParameter): bigint;
  /** Locate a native ordinary class parameter. */
  classIndex(parameter: WeylCosetParameter): bigint;
  /** Iterate native preferred rows without a full axis. */
  rows(): Generator<WeylCosetRow, void, undefined>;
  /** Iterate native word lifts without a full axis. */
  columns(): Generator<WeylCosetColumn, void, undefined>;
  /** Select a generic extension of one invariant ordinary row, in coset order. */
  extension(row: WeylTableIndex): HeckeCosetExtension;
  /** Exact generic trace at the native T-word lift. */
  value(row: WeylTableIndex, column: WeylTableIndex): P;
  /** Exact generic trace of a written T-product or same-parent element. */
  trace(row: WeylTableIndex, input: Word | HeckeElement): P;
}
