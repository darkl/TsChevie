import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';

/** Partition label for a type-A generic character or symmetric-group conjugacy class. */
export interface HeckePartitionParameter {
  /** Family identifying the partition convention: partitions of rank + 1 for A. */
  readonly family: 'A';
  /** Weakly decreasing positive parts; both tables use increasing lexicographic order. */
  readonly partition: readonly number[];
}

/** Ordered bipartition label for type-B/C generic characters and signed cycles. */
export interface HeckeBipartitionParameter {
  /** B denotes the common signed-permutation convention for B and C Coxeter inputs. */
  readonly family: 'B';
  /** Two decreasing partitions of total size rank; class components are positive/negative cycles. */
  readonly bipartition: readonly [readonly number[], readonly number[]];
}

/** Family-tagged labels; narrow family before reading partition or bipartition. */
export type HeckeCharacterParameter = HeckePartitionParameter | HeckeBipartitionParameter;
/** Exact traces: irreducible-character rows and minimal class-word columns. */
export type HeckeCharacterValues = readonly (readonly MultivariateLaurentPolynomial[])[];
/** Standard-symmetrizing-trace Schur elements in the character-row order. */
export type HeckeSchurElements = readonly MultivariateLaurentPolynomial[];

/** Internal family boundary: metadata and lazy exact traces, independent of the public facade. */
export interface HeckeCharacterProvider {
  readonly family: HeckeCharacterParameter['family'];
  readonly rowParameters: readonly HeckeCharacterParameter[];
  readonly columnParameters: readonly HeckeCharacterParameter[];
  readonly rowLabels: readonly string[];
  readonly columnLabels: readonly string[];
  readonly classWords: readonly Word[];
  readonly centralizers: readonly bigint[];
  readonly classSizes: readonly bigint[];
  values(): HeckeCharacterValues;
  schurElement(row: number): MultivariateLaurentPolynomial;
  schurElements(): HeckeSchurElements;
}

export type HeckeCharacterProviderFactory = (
  algebra: HeckeAlgebra,
) => HeckeCharacterProvider | undefined;
