import type { Coxeter, Permutation, Word } from '../../../coxeter/Coxeter.js';

/** Computational allowances, independent of ambient or subgroup group orders. */
export interface WeylNormalizerOptions {
  /** Maximum objects in any parabolic, subsystem or Schreier point orbit. Default 10000. */
  readonly maximumObjects?: number | bigint;
  /** Root-image work allowance for finite orbit/group computations. Default 10000000.
   * Does not bound integer bit complexity, root construction or canonical word descent. */
  readonly maximumOperations?: number | bigint;
}
/** An element of the chosen base-preserving complement, on the complete ambient roots. */
export interface WeylNormalizerElement {
  readonly word: Word;
  readonly rootPermutation: Permutation;
  /** Images in the original ordered subsystem simple base; may have a nontrivial kernel. */
  readonly simplePermutation: Permutation;
}
/** Exact split n=h*c, in written row-action order. */
export interface WeylNormalizerFactorization {
  readonly subgroupWord: Word;
  readonly complement: WeylNormalizerElement;
}
/** A transporter taking the subgroup's root system to a standard parabolic. */
export interface WeylStandardParabolic {
  readonly simpleRootIndices: readonly number[];
  readonly transporter: Word;
}
/** Reflection-subgroup normalizer N=H semidirect C. C stabilizes the supplied base.
 * Its generators are deterministic Schreier choices, not native CHEVIE numbering.
 * It need not be a Coxeter group and its base action need not be faithful. */
export interface WeylNormalizer {
  readonly group: Coxeter;
  readonly subgroup: Coxeter;
  readonly simpleRootImages: readonly number[];
  readonly rootImages: readonly number[];
  readonly generatorImages: readonly Word[];
  readonly order: bigint;
  readonly quotientOrder: bigint;
  readonly isParabolic: boolean;
  readonly standardParabolic: WeylStandardParabolic | undefined;
  readonly complementGenerators: readonly WeylNormalizerElement[];
  readonly normalizerGenerators: readonly Word[];
  /** Accumulated local object visits; products do not form Cartesian object orbits. */
  readonly computation: {
    readonly parabolicObjects: number;
    readonly subsystemObjects: number;
    readonly pointObjects: number;
    readonly operations: bigint;
  };
  /** Test actual root-set stabilization, validating the written ambient word. */
  contains(word: Word): boolean;
  /** Canonical quotient image, preserving the chosen base and the full ambient action. */
  project(word: Word): WeylNormalizerElement;
  /** Unique split factorization, rejecting words outside the normalizer. */
  decompose(word: Word): WeylNormalizerFactorization;
  /** Source word for n^-1*h*n; both input words use their indicated original frames. */
  conjugate(subgroupWord: Word, normalizerWord: Word): Word;
}
