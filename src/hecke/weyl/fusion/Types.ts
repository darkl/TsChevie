import type { Word } from '../../../coxeter/Coxeter.js';
import type { WeylCharacterTable, WeylTableIndex, WeylClassFunction } from '../Types.js';

/** Bound only computations which enumerate source conjugacy classes. */
export interface WeylFusionOptions {
  /** Maximum source classes when constructing fibers. Default 1,000,000. */
  readonly maxSourceClasses?: number | bigint;
}
/** One exact native class-image pair. */
export interface WeylFusionEntry {
  readonly source: bigint;
  readonly target: bigint;
}

/** A certified reflection-subgroup embedding and its lazy class fusion.
 * Root images are actual target roots. Native source and target labels stay
 * fixed, including split D classes and all original generator frames. */
export interface WeylClassFusion {
  readonly source: WeylCharacterTable;
  readonly target: WeylCharacterTable;
  readonly subgroupIndex: bigint;
  /** Target root for each original source simple generator. */
  readonly simpleRootImages: readonly number[];
  /** Target root for every source root, in source.group.roots order. */
  readonly rootImages: readonly number[];
  /** Actual ambient reflection word for every source simple generator. */
  readonly generatorImages: readonly Word[];
  /** Explicit dense request; use image() when the source axis is large. */
  readonly images: readonly bigint[];
  /** Substitute the embedded reflections in written multiplication order. */
  imageWord(word: Word): Word;
  /** Native target class of one native source class. */
  image(sourceClass: WeylTableIndex): bigint;
  /** Iterate class images without a dense vector request. */
  entries(): Generator<WeylFusionEntry, void, undefined>;
  /** Source classes fusing to one target class. Fiber construction sums the
   * source class axis, with an inverse-word shortcut for group isomorphisms. */
  preimages(targetClass: WeylTableIndex, options?: WeylFusionOptions): readonly bigint[];
  /** Pull an ordinary rational class function back along this embedding. */
  restrict(value: WeylClassFunction): WeylClassFunction;
  /** Multiplicity of targetRow in induction of sourceRow. It equals the
   * restriction coefficient and sums only source classes, with an explicit bound. */
  inductionCoefficient(
    sourceRow: WeylTableIndex,
    targetRow: WeylTableIndex,
    options?: WeylFusionOptions,
  ): bigint;
  /** Push a source class function forward with exact centralizer weights.
   * Evaluate only the requested target fibers, never the full target axis. */
  induce(value: WeylClassFunction, options?: WeylFusionOptions): WeylClassFunction;
}
