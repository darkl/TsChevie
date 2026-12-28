import type { Word } from '../../../coxeter/Coxeter.js';
import type { WeylTableIndex } from '../Types.js';
import type { WeylCosetTable } from '../cosets/tables/Types.js';
import type { WeylClassFusion, WeylFusionEntry, WeylFusionOptions } from './Types.js';

/** A certified inclusion H Psi in W Phi, in the same full paired lattice.
 * Character indices select the native preferred extensions on the respective cosets. */
export interface WeylCosetFusion {
  readonly source: WeylCosetTable;
  readonly target: WeylCosetTable;
  /** Underlying ordinary group map, with the actual ordered reflection embedding. */
  readonly embedding: WeylClassFusion;
  /** Reduced target t with Psi = t Phi after both chamber normalizations. */
  readonly twistWord: Word;
  /** Dense class vector on explicit request. Prefer image for large axes. */
  readonly images: readonly bigint[];
  /** Target word for x Psi, i.e. the embedded word for x followed by t. */
  imageWord(word: Word): Word;
  /** Fuse one native twisted conjugacy class. */
  image(sourceClass: WeylTableIndex): bigint;
  /** Iterate native class pairs with no dense axis request. */
  entries(): Generator<WeylFusionEntry, void, undefined>;
  /** Native source classes in a target class. Equal-order inclusions use inverse words. */
  preimages(targetClass: WeylTableIndex, options?: WeylFusionOptions): readonly bigint[];
  /** Value of a preferred target row restricted to one source class. */
  restrictionValue(targetRow: WeylTableIndex, sourceClass: WeylTableIndex): bigint;
  /** Value induced from a preferred source row on a target class, with centralizer weights. */
  inductionValue(
    sourceRow: WeylTableIndex,
    targetClass: WeylTableIndex,
    options?: WeylFusionOptions,
  ): bigint;
  /** Signed coefficient in the two preferred bases. It may be negative on a twisted coset. */
  inductionCoefficient(
    sourceRow: WeylTableIndex,
    targetRow: WeylTableIndex,
    options?: WeylFusionOptions,
  ): bigint;
  /** Inclusion of H Psi^k in W Phi^k, retaining the existing power target tables. */
  power(exponent: number | bigint): Promise<WeylCosetFusion>;
}
