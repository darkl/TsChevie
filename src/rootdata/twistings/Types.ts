import type { Word } from '../../coxeter/Coxeter.js';
import type { RootDatumCoset } from '../RootDatumCoset.js';
import type { RootDatumSubcoset } from '../RootDatumSubcoset.js';
import type { WeylCosetParameter } from '../../hecke/weyl/cosets/tables/Types.js';

/** Bounds on the normalizer/transport calculation, not on the ambient group order. */
export interface RationalTwistingsOptions {
  /** Maximum objects in an individual parabolic, root-set or point orbit. Default 10000. */
  readonly maximumObjects?: number | bigint;
  /** Root-image operations in construction, excluding root/lattice construction,
   * canonical word descent and integer bit complexity. Default 10000000. */
  readonly maximumOperations?: number | bigint;
  /** Maximum elements of the based normalizer complement C to list. Default 10000.
   * Native maximal-torus axes do not enumerate C and ignore this bound. */
  readonly maximumQuotientElements?: number | bigint;
  /** Optional ambient word t with tF normalizing the subsystem.
   * Verified against its actual roots; final canonical quotient classes do not depend on t. */
  readonly transporter?: Word;
}
/** Native ambient twisted-class label, or a canonical relative-complement word.
 * These two representative conventions are deliberately distinguished. */
export type RationalTwistingParameter =
  | { readonly kind: 'ambient'; readonly parameter: WeylCosetParameter }
  | { readonly kind: 'normalizer'; readonly word: Word };

/** A twisted class of N_W(H)/H, identified with the positive-base complement C. */
export interface RationalTwisting {
  readonly index: bigint;
  readonly label: string;
  readonly parameter: RationalTwistingParameter;
  /** Written ambient w; w followed by the parent's forward F preserves the chosen base. */
  readonly word: Word;
  /** Actual full lattice order of wF, including directions outside the subsystem. */
  readonly order: bigint;
  /** Centralizer in C, not in N_W(H) or an enlarged semidirect product. */
  readonly centralizer: bigint;
  /** Twisted C-conjugacy-class size; sizes sum to quotientOrder if forms exist. */
  readonly classSize: bigint;
  /** Constructed only on first access, with the full paired embedding and input wF. */
  readonly subcoset: RootDatumSubcoset;
}
/** Indexed rational forms of one fixed embedded reflection subgroup.
 * A Levi interpretation is asserted only for parabolic reflection subsystems.
 * An arbitrary reflection subsystem is a formal root-datum subcoset; this does
 * not assert its realization as a reductive subgroup in every characteristic. */
export interface RationalTwistings {
  readonly parent: RootDatumCoset;
  readonly generatingRoots: readonly number[];
  readonly simpleRootIndices: readonly number[];
  readonly rootInclusion: readonly number[];
  readonly subgroupOrder: bigint;
  readonly normalizerOrder: bigint;
  readonly quotientOrder: bigint;
  readonly quotientGenerators: readonly Word[];
  readonly isParabolic: boolean;
  readonly size: bigint;
  readonly convention: 'ambient-native-coset' | 'normalizer-shortlex';
  /** One certified based tF, or undefined exactly when there are no rational forms. */
  readonly transporter: Word | undefined;
  readonly computation: {
    readonly operations: bigint;
    readonly parabolicObjects: number;
    readonly subsystemObjects: number;
    readonly pointObjects: number;
    readonly quotientElements: number;
  };
  /** One class, without materializing other entries or any subcoset. */
  entry(index: number | bigint): RationalTwisting;
  /** Iterate class entries in the catalog's stated representative order. */
  entries(): Generator<RationalTwisting, void, undefined>;
  /** Lazy embedded representatives, in the catalog's explicit ordering convention. */
  forms(): Generator<RootDatumSubcoset, void, undefined>;
  /** Explicit bounded dense conversion. Default maximumClasses is 10000. */
  toArray(maximumClasses?: number | bigint): readonly RationalTwisting[];
  /** Recognize any normalizing wF after removing its connected left descents.
   * Rejects words whose actual root action fails to normalize the subsystem. */
  classOf(word: Word): bigint;
  /** Resolve an exact catalog parameter; normalizer words are recognized, not guessed labels. */
  classIndex(parameter: RationalTwistingParameter): bigint;
}
