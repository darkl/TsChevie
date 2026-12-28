import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../../algebra/MultivariateTypes.js';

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

/** Native exceptional G2 character label, written phi_{degree,bInvariant} with optional primes. */
export interface HeckeG2CharacterParameter {
  readonly family: 'G2';
  readonly kind: 'character';
  /** Dimension at the group-algebra specialization. */
  readonly degree: 1 | 2;
  /** Smallest exponent in the fake degree. */
  readonly bInvariant: number;
  /** Native prime index distinguishing the two degree-one, b=3 labels. */
  readonly index?: 1 | 2;
}

/** Native G2 conjugacy class; the paired-root convention distinguishes the two reflections. */
export interface HeckeG2ClassParameter {
  readonly family: 'G2';
  readonly kind: 'class';
  /** CHEVIE class name, parallel to columnLabels. */
  readonly name: string;
  /** Order of its minimal representative in the underlying dihedral group. */
  readonly order: 1 | 2 | 3 | 6;
}

/** Native F4 character label phi_{degree,bInvariant}, with primes when needed. */
export interface HeckeF4CharacterParameter {
  readonly family: 'F4';
  readonly kind: 'character';
  /** Dimension at the group-algebra specialization. */
  readonly degree: 1 | 2 | 4 | 6 | 8 | 9 | 12 | 16;
  /** Smallest exponent in the fake degree. */
  readonly bInvariant: number;
  /** Native prime index, retaining the long/short paired-root convention. */
  readonly index?: 1 | 2;
}

/** Native F4 class in the paired long,long,short,short root frame. */
export interface HeckeF4ClassParameter {
  readonly family: 'F4';
  readonly kind: 'class';
  /** CHEVIE class name, parallel to columnLabels and classWords. */
  readonly name: string;
  /** Order of the representative in the underlying F4 Weyl group. */
  readonly order: 1 | 2 | 3 | 4 | 6 | 8 | 12;
}

/** Native E6 character label, with degree and minimal fake-degree exponent. */
export interface HeckeE6CharacterParameter {
  readonly family: 'E6';
  readonly kind: 'character';
  /** Dimension of the corresponding ordinary Weyl character. */
  readonly degree: 1 | 6 | 10 | 15 | 20 | 24 | 30 | 60 | 64 | 80 | 81 | 90;
  readonly bInvariant: number;
}

/** E6 Weyl class, with the exact native T-word lift recorded by the table. */
export interface HeckeE6ClassParameter {
  readonly family: 'E6';
  readonly kind: 'class';
  readonly name: string;
  readonly order: 1 | 2 | 3 | 4 | 5 | 6 | 8 | 9 | 10 | 12;
}

/** Native E7 character label, retaining the distinct degree-512 rows. */
export interface HeckeE7CharacterParameter {
  readonly family: 'E7';
  readonly kind: 'character';
  readonly degree:
    | 1
    | 7
    | 15
    | 21
    | 27
    | 35
    | 56
    | 70
    | 84
    | 105
    | 120
    | 168
    | 189
    | 210
    | 216
    | 280
    | 315
    | 336
    | 378
    | 405
    | 420
    | 512;
  /** Lowest fake-degree exponent, in the native ordered Weyl labels. */
  readonly bInvariant: number;
}

/** Native E7 class, with its exact T-word lift supplied separately. */
export interface HeckeE7ClassParameter {
  readonly family: 'E7';
  readonly kind: 'class';
  readonly name: string;
  readonly order: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 14 | 15 | 18 | 30;
}

/** Native E8 label. The four degree-4096 rows have distinct fake-degree minima. */
export interface HeckeE8CharacterParameter {
  readonly family: 'E8';
  readonly kind: 'character';
  /** Dimension of the ordinary Weyl representation. */
  readonly degree:
    | 1
    | 8
    | 28
    | 35
    | 50
    | 56
    | 70
    | 84
    | 112
    | 160
    | 168
    | 175
    | 210
    | 300
    | 350
    | 400
    | 420
    | 448
    | 525
    | 560
    | 567
    | 700
    | 840
    | 972
    | 1008
    | 1050
    | 1134
    | 1296
    | 1344
    | 1400
    | 1575
    | 1680
    | 2016
    | 2100
    | 2240
    | 2268
    | 2400
    | 2688
    | 2800
    | 2835
    | 3150
    | 3200
    | 3240
    | 3360
    | 4096
    | 4200
    | 4480
    | 4536
    | 5600
    | 5670
    | 6075
    | 7168;
  /** Lowest fake-degree exponent in the native label. */
  readonly bInvariant: number;
}

/** Native E8 Weyl class, with ordered T-word lift recorded by the table. */
export interface HeckeE8ClassParameter {
  readonly family: 'E8';
  readonly kind: 'class';
  readonly name: string;
  readonly order: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 14 | 15 | 18 | 20 | 24 | 30;
}

/** Splitting choices for one connected Cartan component. */
export interface HeckeFactorOptions {
  /**
   * G2 hint r with r^2=abcd for the two generator root pairs (a,b),(c,d).
   * Native equal/cubic determinant-product conventions take precedence. Other
   * G2 cases use this hint, or extract an exact Laurent-monomial square root.
   * Choosing the other sign exchanges the two-dimensional rows while their
   * native labels stay fixed. Explicit hints are snapshotted at construction
   * and validated on the first trace, two-dimensional Schur request or
   * selection of a direct matrix model.
   * Without a hint only the two-dimensional rows on rotation powers 1
   * and 3 and their Schur elements require a square root.
   * All other families ignore this hint.
   */
  readonly rootProduct?: MultivariateInput;
  /**
   * E7 or E8 common root r with r^2=-ab for the ordered quadratic roots (a,b).
   * The choice fixes the E7 degree-512 and E8 degree-4096 rows and takes precedence
   * over extraction of a positive-coefficient monomial root of q=-a/b.
   * The normalized root in the native source is r/(-b). The hint is snapshotted
   * with the metadata and validated when a trace is requested. The full matrix
   * and the root-dependent entries (18 in E7, 96 in E8) require this root.
   * E7 and E8 Schur elements are independent of it. F4 and E6 trace tables
   * ignore it, while their W-graph models use it for generator coefficients.
   */
  readonly rootParameter?: MultivariateInput;
}

/** Root choices for a connected table or the factors of a direct product. */
export interface HeckeCharacterTableOptions extends HeckeFactorOptions {
  /**
   * One entry per connected component, in algebra.group.cartantype order.
   * Each entry overrides the corresponding top-level root defaults. Use {}
   * for a component that needs no override. The empty diagram takes [].
   */
  readonly factors?: readonly HeckeFactorOptions[];
}

/** One connected label, including the established type-A label for the unit. */
export type HeckeFactorParameter =
  | HeckePartitionParameter
  | HeckeBipartitionParameter
  | HeckeEvenSignedParameter
  | HeckeG2CharacterParameter
  | HeckeG2ClassParameter
  | HeckeF4CharacterParameter
  | HeckeF4ClassParameter
  | HeckeE6CharacterParameter
  | HeckeE6ClassParameter
  | HeckeE7CharacterParameter
  | HeckeE7ClassParameter
  | HeckeE8CharacterParameter
  | HeckeE8ClassParameter;

/** A direct-product label in the identified order of the connected diagrams. */
export interface HeckeProductParameter {
  readonly family: 'product';
  readonly kind: 'character' | 'class';
  /** Zero-based positions in the factor tables. The last index varies fastest. */
  readonly indices: readonly number[];
  /** Native labels in the same order, retaining split indices and root conventions. */
  readonly factors: readonly HeckeFactorParameter[];
}

/** Family-tagged labels of single factors and arbitrary direct products. */
export type HeckeCharacterParameter = HeckeFactorParameter | HeckeProductParameter;

/** Zero-based safe integer, exact bigint, or tuple of zero-based factor positions. */
export type HeckeTableIndex = number | bigint | readonly number[];

/** Metadata for a single character without constructing a complete product axis. */
export interface HeckeCharacterRow {
  readonly label: string;
  readonly parameter: HeckeCharacterParameter;
}

/** Metadata for one conjugacy class in the original ambient frame. */
export interface HeckeClassColumn {
  readonly label: string;
  readonly parameter: HeckeCharacterParameter;
  readonly word: Word;
  readonly centralizer: bigint;
  readonly classSize: bigint;
}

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
  readonly family: HeckeFactorParameter['family'];
  readonly rowParameters: readonly HeckeFactorParameter[];
  readonly columnParameters: readonly HeckeFactorParameter[];
  readonly rowLabels: readonly string[];
  readonly columnLabels: readonly string[];
  readonly classWords: readonly Word[];
  readonly centralizers: readonly bigint[];
  readonly classSizes: readonly bigint[];
  /** Entrywise access for large tables and traces over a smaller coefficient ring. */
  value?(row: number, column: number): MultivariateLaurentPolynomial;
  values(): HeckeCharacterValues;
}

export type HeckeCharacterProviderFactory = (
  algebra: HeckeAlgebra,
  options: HeckeCharacterTableOptions,
) => HeckeCharacterProvider | undefined;
