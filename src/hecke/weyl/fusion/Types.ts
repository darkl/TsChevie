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

/** Common lazy class map and its exact adjoint, for a certified homomorphism.
 * For noninjective maps the adjoint first averages over the kernel. */
export interface WeylClassMap {
  readonly source: WeylCharacterTable;
  readonly target: WeylCharacterTable;
  /** Actual ambient word for each original source simple generator. */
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
  /** Pull an ordinary rational class function back along this homomorphism. */
  restrict(value: WeylClassFunction): WeylClassFunction;
  /** Multiplicity of targetRow in induction of sourceRow. It equals the
   * restriction coefficient and sums only source classes, with an explicit bound. */
  inductionCoefficient(
    sourceRow: WeylTableIndex,
    targetRow: WeylTableIndex,
    options?: WeylFusionOptions,
  ): bigint;
  /** Push a source class function forward with exact centralizer weights,
   * averaging over the kernel when the map is not injective.
   * Evaluate only the requested target fibers, never the full target axis. */
  induce(value: WeylClassFunction, options?: WeylFusionOptions): WeylClassFunction;
}

/** A certified reflection embedding. Native labels and original frames stay fixed. */
export interface WeylClassFusion extends WeylClassMap {
  readonly subgroupIndex: bigint;
  readonly simpleRootImages: readonly number[];
  readonly rootImages: readonly number[];
}
/** Bounds for certifying arbitrary generator-word maps between Weyl groups. */
export interface WeylWordFusionOptions {
  /** Require kernel order one. Default true. False explicitly permits a general homomorphism. */
  readonly requireInjective?: boolean;
  /** Proposed inverse images of every target generator, in original source words.
   * Both Coxeter presentations and both composite identities are checked.
   * A verified inverse avoids the image-order chain and source class-fiber scans. */
  readonly inverseGeneratorImages?: readonly Word[];
  /** Maximum points in any Schreier orbit. Default 10000. */
  readonly maximumObjects?: number | bigint;
  /** Charged root-image work in certification. Default 10000000. */
  readonly maximumOperations?: number | bigint;
}
/** A checked presentation plus image-order or explicit inverse certificate. */
export interface WeylWordFusionCertificate {
  readonly method: 'schreier-order' | 'inverse-words';
  readonly operations: bigint;
  readonly pointObjects: number;
}
/** General word-defined fusion; its source and target retain native Weyl tables.
 * Source generators need not map to reflections. No raw table-only fusion is inferred. */
export interface WeylWordFusion extends WeylClassMap {
  readonly imageOrder: bigint;
  readonly kernelOrder: bigint;
  readonly imageIndex: bigint;
  readonly isInjective: boolean;
  readonly certificate: WeylWordFusionCertificate;
}
