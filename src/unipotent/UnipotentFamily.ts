import type { Matrix } from '../algebra/Matrix.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { Bipartition, ClassicalSymbol } from './ClassicalSymbols.js';
import type { FiniteField } from './FiniteField.js';

/**
 * One geometric unipotent class before splitting into rational classes over a finite field.
 */
export interface UnipotentClass {
  /**
   * Jordan partition in classical types; empty for G2, whose classes have named labels.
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
  /** Whether the geometric component group is abelian; explicitly recorded for odd-characteristic Spin and half-spin. */
  readonly componentGroupIsAbelian?: boolean;
  /** Cyclic invariant factors of an abelian component group; absent for nonabelian Spin groups. Empty means trivial. */
  readonly componentGroupInvariantFactors?: readonly number[];
  /** Even Jordan blocks with epsilon=0 in characteristic-two B/C/D, one entry per paired block; absent otherwise. */
  readonly epsilonZeroParts?: readonly number[];
  /** CHEVIE component conjugacy-class labels; present for B/C/D forms with verified Springer metadata. The trivial label is empty. */
  readonly componentClassNames?: readonly string[];
  /** CHEVIE irreducible component-character labels, indexing Springer local systems; absent for odd-characteristic Spin and half-spin. */
  readonly componentCharacterNames?: readonly string[];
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
  /** Semisimple rank of the relative Weyl group. */
  readonly relativeRank: number;
  /** Cartan matrix of the relative Weyl group, retaining its B/C orientation. */
  readonly relativeCartan: Matrix;
  /** Unscaled Frobenius permutation of relative simple roots for a twisted series; absent for split input. */
  readonly relativeFrobenius?: readonly number[];
  /** Simple-root indices of the cuspidal Levi, in the input root datum. */
  readonly levi: readonly number[];
  /** Difference of row lengths in the Lusztig–Spaltenstein symbol. */
  readonly defect: number;
  /** Values on CHEVIE's fixed simply-connected central generators, before isogeny descent. */
  readonly centralCharacter: readonly CentralCharacterValue[];
  /** Index of the corresponding unipotent Harish-Chandra series, or null when there is none. */
  readonly harishChandraSeries: number | null;
  /** Pairs [geometric class, component character], in relative Weyl-character order. */
  readonly localSystems: readonly (readonly [number, number])[];
}
/** Class metadata independent of Green factorization and value-table support. */
export interface UnipotentClassMetadata {
  readonly springerSeries?: readonly SpringerSeries[];
  readonly rationalClasses?: readonly (readonly [number, number])[];
  readonly rationalClassNames?: readonly string[];
  readonly closureCovers: readonly (readonly number[])[];
}
export interface RationalTableProvider {
  table(kind: 'green' | 'unipotent', qMod3?: 1 | 2): readonly (readonly ValuePolynomial[])[];
}
/** Default rational-domain operation for family providers. */
export abstract class RationalValueProvider implements RationalTableProvider {
  abstract table(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly ValuePolynomial[])[];
  rationalValues(): RationalTableProvider {
    return this;
  }
}
export interface ValueRowParameters {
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
 * Family-specific data at the public table boundary.
 * Providers own Springer input, class/character labels, scalar domain and admissible fields.
 * The classical providers share the Green solver and Fourier assembly; public entry points
 * dispatch through these operations without testing concrete provider classes.
 */
export interface UnipotentFamily<P = ValuePolynomial> {
  readonly geometricClasses: readonly UnipotentClass[];
  /** Available geometric metadata; absent when the family has no checked implementation yet. */
  readonly classMetadata?: UnipotentClassMetadata;
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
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
  /**
   * Request a new class record when a numeric field selects different geometric family data.
   */
  specializationCharacteristic?(field: FiniteField): number | undefined;
  readonly classSizes: readonly ValuePolynomial[];
  /**
   * Reject unsupported characteristics or specialization into the wrong symbolic residue branch.
   */
  validateField(field: FiniteField, qMod3?: 1 | 2): void;
}
