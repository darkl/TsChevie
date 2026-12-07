import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';

/** Partition label for a type-A generic character or symmetric-group conjugacy class. */
export interface HeckePartitionParameter {
  /** Family identifying the partition convention: partitions of rank + 1 for A. */
  readonly family: 'A';
  /** Weakly decreasing positive parts, in CHEVIE's increasing lexicographic table order. */
  readonly partition: readonly number[];
}

/** Ordered bipartition label for type-B/C generic characters and signed cycles. */
export interface HeckeBipartitionParameter {
  /** B denotes the common signed-permutation convention for B and C Coxeter inputs. */
  readonly family: 'B';
  /**
   * Two decreasing partitions of total size rank. Character components follow
   * the ordered special roots (A,B); class components are positive/negative
   * signed cycles. Both use CHEVIE's native bipartition order.
   */
  readonly bipartition: readonly [readonly number[], readonly number[]];
}

/** Unordered type-D bipartition, retaining split characters and split conjugacy classes. */
export interface HeckeEvenSignedParameter {
  /** D denotes the even signed-permutation convention. */
  readonly family: 'D';
  /**
   * Character components have combined size rank and are ordered by CHEVIE's
   * partition comparison. Class components give positive/negative cycles,
   * with an even number of negative cycles.
   */
  readonly bipartition: readonly [readonly number[], readonly number[]];
  /**
   * Equal character components and all-even positive class types split into
   * constituents 0 (+) and 1 (-). Split class 0 meets the first-end A parabolic
   * [0,2,3,...] of the identified D frame; class 1 meets [1,2,3,...].
   */
  readonly degeneracy?: 0 | 1;
}

/** Family-tagged labels; narrow family before reading partitions or split indices. */
export type HeckeCharacterParameter =
  | HeckePartitionParameter
  | HeckeBipartitionParameter
  | HeckeEvenSignedParameter;
/** Exact traces: irreducible-character rows and minimal class-word columns. */
export type HeckeCharacterValues = readonly (readonly MultivariateLaurentPolynomial[])[];
/** Standard-symmetrizing-trace Schur elements in the character-row order. */
export type HeckeSchurElements = readonly MultivariateLaurentPolynomial[];

/** Internal lazy Schur operations, sharing selected rows with the complete vector. */
export interface HeckeSchurProvider {
  schurElement(row: number): MultivariateLaurentPolynomial;
  schurElements(): HeckeSchurElements;
}

/** Internal family boundary: metadata and lazy exact traces, independent of the public facade. */
export interface HeckeCharacterProvider extends HeckeSchurProvider {
  readonly family: HeckeCharacterParameter['family'];
  readonly rowParameters: readonly HeckeCharacterParameter[];
  readonly columnParameters: readonly HeckeCharacterParameter[];
  readonly rowLabels: readonly string[];
  readonly columnLabels: readonly string[];
  readonly classWords: readonly Word[];
  readonly centralizers: readonly bigint[];
  readonly classSizes: readonly bigint[];
  values(): HeckeCharacterValues;
}

export type HeckeCharacterProviderFactory = (
  algebra: HeckeAlgebra,
) => HeckeCharacterProvider | undefined;
