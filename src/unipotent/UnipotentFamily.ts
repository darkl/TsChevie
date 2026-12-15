import type { RootDatum } from '../rootdata/RootDatum.js';
import type { CyclotomicLaurentPolynomial } from '../algebra/CyclotomicLaurentPolynomial.js';
import type { ExactICCSeriesData, ICCSeriesData } from './green/ICCTypes.js';
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import type { Matrix } from '../algebra/Matrix.js';
import { SquareRootLaurentPolynomial } from '../algebra/SquareRootLaurentPolynomial.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { Bipartition, ClassicalSymbol } from './classical/characters/ClassicalSymbols.js';
import type { FiniteField } from './FiniteField.js';

/** Frobenius action on a full geometric component group and its twisted conjugacy classes. */
export interface ComponentFrobenius {
  /** Permutation of the full geometric conjugacy-class indices. */
  readonly classPermutation: readonly number[];
  /** Permutation of the full geometric irreducible-character indices. */
  readonly characterPermutation: readonly number[];
  /** Full geometric indices of fixed characters, in preferred coset-extension row order. */
  readonly stableCharacterIndices: readonly number[];
  /** F-twisted component-class names, indexing rational classes on this geometric support. */
  readonly twistedClassNames: readonly string[];
  /** F-twisted component-class sizes, summing to the full geometric component order. */
  readonly twistedClassSizes: readonly number[];
}

/**
 * One geometric unipotent class before splitting into rational classes over a finite field.
 */
export interface UnipotentClass {
  /** Factor geometric indices for a certified direct product, last factor varying fastest. */
  readonly factorClassIndices?: readonly number[];
  /** Norm-component basis size for a Frobenius factor orbit. Rational columns use
   * this return-component basis, while componentClassNames and character indices
   * retain the full geometric product. Field descent can select fewer columns. */
  readonly rationalComponentBasisSize?: number;
  /**
   * Jordan partition in the provider's canonical classical frame; empty for
   * tori and named exceptional classes. Embedded D4 triality can place the
   * actual natural vector weight on another outer node. In characteristic-two
   * odd SO this is the symplectic polar-quotient partition; the natural
   * odd-dimensional partition adds one part of size one.
   */
  readonly partition: readonly number[];
  /**
   * The geometric class label in CHEVIE order, before component-group suffixes.
   */
  readonly name: string;
  /**
   * Dimension of the geometric conjugacy class.
   */
  readonly dimension: number;
  /**
   * Dimension of the variety of Borel subgroups containing a representative u.
   */
  readonly dimBu: number;
  /**
   * Order of the component group A(u)=C_G(u)/C_G(u)^0 for this isogeny form.
   */
  readonly componentGroupOrder: number;
  /** Whether the geometric component group is abelian; explicitly recorded for odd-characteristic Spin/half-spin and split F4. */
  readonly componentGroupIsAbelian?: boolean;
  /**
   * Cyclic invariant factors when an abelian structure is implemented. Empty means trivial;
   * absent means unavailable, including nonabelian Spin groups and current A/G2 records.
   */
  readonly componentGroupInvariantFactors?: readonly number[];
  /**
   * Cyclic invariant factors of Z(A(u)), including nonabelian component groups.
   * Recorded for odd-characteristic Spin/half-spin and split F4; empty means trivial.
   */
  readonly componentGroupCenterInvariantFactors?: readonly number[];
  /** Even Jordan blocks with epsilon=0 in characteristic-two B/C/D, one entry per paired block; absent otherwise. */
  readonly epsilonZeroParts?: readonly number[];
  /** Component conjugacy-class labels in the verified provider basis, including normalized Clifford lifts for Spin. A trivial component uses the empty label or Id according to the family basis. */
  readonly componentClassNames?: readonly string[];
  /** Irreducible component-character labels, indexing full geometric Springer local systems. Spin inflates SO/PSO characters and appends faithful z=-1 or omega-phase labels; field descent retains these original indices. */
  readonly componentCharacterNames?: readonly string[];
  /** Implemented nontrivial component action; rational columns use its twistedClassNames rather than ordinary component classes. */
  readonly componentFrobenius?: ComponentFrobenius;
}

/** An exact root of unity exp(2*pi*i*exponent/order), with minimal positive order. */
export interface CentralCharacterValue {
  /** Multiplicative order of the root of unity. */
  readonly order: number;
  /** Reduced exponent, between zero and order-1. */
  readonly exponent: number;
}

/** One generalized Springer series in CHEVIE order; all indices are zero based. */
export interface SpringerSeries {
  /** Factor series indices for a direct product in Cartesian order. */
  readonly factorSeriesIndices?: readonly number[];
  /** Semisimple rank of the relative Weyl group. */
  readonly relativeRank: number;
  /** Cartan matrix of the relative Weyl group, retaining its B/C and exceptional long/short orientation. */
  readonly relativeCartan: Matrix;
  /** Relative Weyl-character labels parallel to localSystems when the provider supplies names.
   * F4 uses Alvis-Carter/Kondo labels (2_1 has long/short reflection traces 2/0);
   * its rank-zero singleton is Id. Other providers retain their documented parameter order. */
  readonly characterNames?: readonly string[];
  /** Normalized Frobenius permutation of relative simple roots; exceptional root multipliers are retained in relativeFrobeniusPullback. Omitted for identity action. */
  readonly relativeFrobenius?: readonly number[];
  /** Integral exceptional base pullback J on relative simple-root rows; full Frobenius is tJ at Q=2t². Ordinary cosets omit this field. */
  readonly relativeFrobeniusPullback?: Matrix;
  /** Preferred-extension comparison signs parallel to localSystems, before component expansion. */
  readonly greenSigns?: readonly (1 | -1)[];
  /** Exact Frobenius comparison roots of unity parallel to localSystems, multiplying X rows before the almost-to-actual Fourier transform; distinct from greenSigns on Y columns. */
  readonly frobeniusScalars?: readonly CentralCharacterValue[];
  /** Simple-root indices of the cuspidal Levi, in the input root datum. */
  readonly levi: readonly number[];
  /** Difference of row lengths in the Lusztig–Spaltenstein symbol; zero for type A, exceptional types and faithful Spin series without an attached symbol defect. */
  readonly defect: number;
  /** Values on CHEVIE's fixed simply-connected central generators, before isogeny descent. */
  readonly centralCharacter: readonly CentralCharacterValue[];
  /** Index of the corresponding almost Harish-Chandra series, or null when absent;
   * the scalar comparison and value-table capability are verified separately. */
  readonly harishChandraSeries: number | null;
  /** Pairs [geometric class, component character], in relative Weyl-character order. */
  readonly localSystems: readonly (readonly [geometricClass: number, componentCharacter: number])[];
}

/** A type-A Jordan parameter on one specified connected block of simple roots. */
export interface TypeAClassParameter {
  /** Indices in the original UnipotentClasses.group simple-root array; the set fixes the embedded factor. */
  readonly rootIndices: readonly number[];
  /** Nonincreasing Jordan block sizes for this type-A factor. */
  readonly partition: readonly number[];
}

/** Complete rooted partition tuples, parallel to the provider's geometric classes. */
export type RootedTypeAClassParameters = readonly (readonly TypeAClassParameter[])[];

/** Class metadata independent of Green factorization and value-table support. */
export interface UnipotentClassMetadata {
  /** Verified local-system correspondence; absence must not be replaced by an empty series list. */
  readonly springerSeries?: readonly SpringerSeries[];
  /** Verified zero-based [geometric class, component representative] indices, using F-twisted classes when needed. */
  readonly rationalClasses?: readonly (readonly [number, number])[];
  /** Labels parallel to rationalClasses. */
  readonly rationalClassNames?: readonly string[];
  /** Immediate geometric closure containments, indexed by the provider's geometricClasses. */
  readonly closureCovers: readonly (readonly number[])[];
}

export interface RationalTableProvider {
  table(kind: 'green' | 'unipotent', qMod3?: 1 | 2): readonly (readonly ValuePolynomial[])[];
}

/** Default table capability and rational-domain operation for rational providers. */
export abstract class RationalValueProvider implements RationalTableProvider {
  abstract table(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly ValuePolynomial[])[];

  /** Lift a rational table to exact half-powers; classical providers retain their Springer shifts. */
  squareRootTable(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    return this.table(kind, qMod3).map((row) => row.map(SquareRootLaurentPolynomial.of));
  }

  /** Lift exact half-power operations into a general cyclotomic coefficient field. */
  exactTable(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly CyclotomicHalfPolynomial[])[] {
    return this.squareRootTable(kind, qMod3).map((row) => row.map(CyclotomicHalfPolynomial.of));
  }

  /** Return this provider's table operations without constructing a value matrix. */
  valueProvider(): this {
    return this;
  }

  rationalValues(): RationalTableProvider {
    return this;
  }
}

export interface ValueRowParameters {
  /** Factor row indices for a direct-product table; rowSeries identifies its Green block. */
  readonly factorRows?: Matrix;
  /** Zero-based simple-reflection words for Green coset rows. Principal words use the caller's root frame; nonprincipal words use their relative generators, identified by rowSeries. */
  readonly rowWords?: Matrix;
  /** Springer-series index parallel to each Green row, disambiguating relative class words and singleton labels. */
  readonly rowSeries?: readonly number[];
  /**
   * Classical symbols for unipotent-character rows; degenerate type D symbols keep their index.
   */
  readonly rowSymbols?: readonly ClassicalSymbol[];
  /**
   * Positive/negative signed-cycle partitions for classical Green rows.
   */
  readonly rowBipartitions?: readonly Bipartition[];
  /** Type D Weyl-class split indices; null for a signed-cycle parameter that does not split. */
  readonly rowDegeneracies?: readonly (0 | 1 | null)[];
}

/**
 * Geometric class capability selected once for a root datum and characteristic.
 * Class metadata has a separate availability check for each field.
 * Value entry points request table operations through valueProvider.
 */
export interface UnipotentFamily<P = ValuePolynomial> {
  /** Certified rooted type-A parameters; absent for providers without this geometric action model. */
  readonly typeAClassParameters?: RootedTypeAClassParameters | undefined;
  readonly geometricClasses: readonly UnipotentClass[];
  readonly classMetadata?: UnipotentClassMetadata;
  /** Almost-series radix for product Springer indices when classes use a quotient model. */
  readonly almostSeriesLength?: number;
  /** Field-aware class and Springer metadata preserving full geometric component indices and family-specific descent. */
  classMetadataAt?(field: FiniteField): UnipotentClassMetadata;
  /**
   * Forward rational-class permutation for a certified positive-base pullback.
   * Indices are parallel to classMetadataAt(field).rationalClasses. Return
   * undefined when the supplied root permutation has no certified class action.
   * The original ambient datum certifies the kind of conjugation (isometry,
   * for the ordinary SO rule). This pure operation retains all rational labels.
   */
  rationalClassPermutation?(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined;
  /** Select table operations, optionally fixing a finite-field branch while keeping the polynomial variable formal. */
  valueProvider(field?: FiniteField): UnipotentValueProvider<P>;
  /** Ordinary Green row for a word in this datum’s simple roots; field selects the table branch. */
  ordinaryGreenRow?(word: readonly number[], field: FiniteField): number;
  /** Field-independent ordinary row lookup, when the provider certifies a fixed symbolic row basis. */
  symbolicOrdinaryGreenRow?(word: readonly number[]): number;
  /** Construct one ICC series from cached factors without constructing value tables. */
  iccSeries?(index: number, field?: FiniteField): ICCSeriesData;
  /** Exact ICC factors in cyclotomic half-powers, independent of Green row transforms. */
  exactICCSeries?(index: number, field?: FiniteField): ExactICCSeriesData;
  /** Count rational classes over the field, parallel to geometricClasses, when descent is implemented. */
  rationalClassCounts?(field: FiniteField): readonly number[];
  /** Select different geometric data when a numeric field requires a characteristic branch. */
  specializationCharacteristic?(field: FiniteField): number | undefined;
}

/**
 * Complete table capability: scalar domain, labels, finite-field rules and values.
 * The public boundary uses these operations without concrete-family type checks.
 * B/C/D providers supply data to the shared Green kernel and Fourier assembly.
 */
export interface UnipotentValueProvider<P = ValuePolynomial> {
  /** Representative field size selecting the symbolic central-character branch, when specified. */
  readonly fieldBranch?: bigint;
  /** Return exact cyclotomic half-powers for generalized Green or unipotent values. */
  exactTable?(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly CyclotomicHalfPolynomial[])[];
  /** Optional exact projection to the existing Q(zeta3) scalar API, rejecting larger fields. */
  cyclotomicTable?(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly CyclotomicLaurentPolynomial[])[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
  /** Row counts of the concatenated generalized Springer blocks when full class metadata is pending.
   * Product composition uses these pure counts; ordinary table labels remain unchanged. */
  readonly greenSeriesRowCounts?: readonly number[];
  readonly unipotentRowNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  /**
   * Return symbolic Green or unipotent values with rows and columns in this provider's label order.
   */
  table(kind: 'green' | 'unipotent', qMod3?: 1 | 2): readonly (readonly P[])[];
  /**
   * Attach family-specific row parameters without changing scalar matrix ordering.
   */
  rowParameters?(kind: 'green' | 'unipotent'): ValueRowParameters;
  /**
   * Select the G2 q-mod-3 branch (default 1 for symbolic data), or undefined if it is irrelevant.
   */
  residue(field?: FiniteField): 1 | 2 | undefined;
  /**
   * Return the rational-domain operations, or reject a scalar domain requiring cyclotomic entry points.
   */
  rationalValues(): RationalTableProvider;
  /** Return values in Q[sqrt(q),sqrt(q)^-1], retaining half-integral Springer normalizations. */
  squareRootTable?(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly SquareRootLaurentPolynomial[])[];
  readonly classSizes: readonly ValuePolynomial[];
  /**
   * Reject unsupported characteristics or specialization into the wrong symbolic residue branch.
   */
  validateField(field: FiniteField, qMod3?: 1 | 2): void;
}
