import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import type { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import type {
  GeneralLinearClassType,
  GeneralLinearPrimaryType,
} from '../../DeligneLusztigTypes.js';
import type { DeterminantCount } from '../DeterminantCounts.js';
import type { LinearOrbitSupply, SpectrumSpecialization } from '../DeterminantOneDomain.js';

/** Exact scalar-orbit count, with terms active when their order divides q−1. */
export type ProjectiveLinearCount = DeterminantCount;

/** GL primary profile and the stabilizer under the base-field scalar group. */
export interface ProjectiveLinearClassProfile {
  /** Distinct irreducible factors with positive Jordan partitions, in either input order. */
  readonly primary: GeneralLinearClassType;
  /** Order of the F_q× subgroup preserving the full Jordan-decorated spectrum, a positive divisor of n. */
  readonly scalarOrder: number;
}

/** Marked lift to GL, with the scalar quotient retained as a separate condition. */
export interface ProjectiveLinearParameter {
  readonly kind: 'projective-linear';
  readonly primary: readonly (GeneralLinearPrimaryType & { readonly element: SymbolicElement })[];
  /** Required Jordan-preserving rational scalar stabilizer, tested after choosing the field and marks. */
  readonly scalarOrder: number;
  /** Exact periods and pairwise disjointness before the common scalar quotient. */
  readonly conditions: readonly SymbolicClassCondition[];
}

/** Field size and marked nonzero eigenvalues as exact phases in Q/Z. */
export type ProjectiveLinearSpecialization = SpectrumSpecialization;

/** A condition on the base-field scalar action, separate from individual orbit supplies. */
export interface ProjectiveScalarCondition {
  readonly kind: 'rational-scalar-order';
  readonly order: number;
}

/** Scalar translations preserving the geometric spectrum and their rational fixed subgroup. */
export interface ProjectiveScalarStabilizer {
  /** Order of the full geometric cyclic component group, including nonrational scalars. */
  readonly geometricOrder: number;
  /** Order of the rational scalar subgroup: gcd(h,q−1) in PGL or gcd(h,q+1) in PGU. */
  readonly rationalOrder: number;
  /** Frobenius sends a generator to this power modulo geometricOrder. Zero for the trivial group. */
  readonly frobeniusPower: number;
  /** Phases of the geometric scalar subgroup, in consecutive generator powers. */
  readonly scalars: readonly Rational[];
  /** Phases of the rational scalar subgroup for the selected Frobenius, in consecutive generator powers. */
  readonly rationalScalars: readonly Rational[];
  /** Multiplication by exp(2πi/geometricOrder) on the ordered distinct lifted eigenvalues. */
  readonly generatorPermutation: readonly number[];
}

/** A rational class marked by a GL lift, preserving its projective point and Frobenius transport. */
export interface ProjectiveLinearRepresentative {
  readonly group: RootDatum;
  readonly fieldSize: bigint;
  /** Geometric point in the original projective lattice. It can be shared by distinct rational classes. */
  readonly element: SemisimpleElement;
  /** w with wF(element)=element, in zero-based simple reflections in the caller's frame. */
  readonly frobeniusWord: readonly number[];
  /** Embedded connected centralizer torus with Frobenius wF. */
  readonly connectedCentralizer: RootDatumSubcoset;
  readonly scalarStabilizer: ProjectiveScalarStabilizer;
  /** Exact identity of the F_q-scalar orbit of this lift's unordered spectrum. Compare within one catalog. */
  readonly rationalKey: string;
  /** Order of the full rational centralizer, including rational components. */
  readonly centralizerOrder: bigint;
  /** Size of this individual rational projective class. */
  readonly classSize: bigint;
}

/** Shared scalar-stratum data for regular or arbitrary projective Jordan families. */
export interface ProjectiveLinearFamily<IsSemisimple extends boolean> {
  readonly name: string;
  readonly profile: ProjectiveLinearClassProfile;
  readonly isSemisimple: IsSemisimple;
  readonly parameter: ProjectiveLinearParameter;
  /**
   * Primary orbit supplies and the requested rational scalar order, before choosing q.
   * The complete availability criterion is positivity of classMultiplicity.
   */
  readonly conditions: readonly (LinearOrbitSupply | ProjectiveScalarCondition)[];
  /**
   * Exact q-free rational class count after the common scalar quotient.
   * Sum terms whose order divides q−1; a positive result means this family exists.
   */
  readonly classMultiplicity: ProjectiveLinearCount;
  /** Full rational centralizer order on this scalar stratum. */
  readonly centralizerOrder: LaurentPolynomial;
  /** Individual class size, integral whenever this stratum is realizable. */
  readonly classSize: RationalLaurentPolynomial;
  /**
   * Evaluate the positive-count availability criterion at a prime power.
   * This is independent of the chosen torus, theta and any resulting zero value.
   * @throws RangeError for an invalid finite field size.
   */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Resolve the marked rational class with its full scalar components and Frobenius.
   * Common F_q scalar multiples and Frobenius re-markings give the same rationalKey.
   * @throws RangeError for invalid fields, periods, collisions or a different scalar stabilizer.
   */
  rationalRepresentative(options: ProjectiveLinearSpecialization): ProjectiveLinearRepresentative;
  /**
   * Compute all geometric scalar symmetries and the Frobenius action on that cyclic group.
   * @throws RangeError for invalid fields, marks or a different rational scalar stabilizer.
   */
  scalarStabilizer(options: ProjectiveLinearSpecialization): ProjectiveScalarStabilizer;
}

/** Realizable primary and scalar stratum with exact rational class counts and cardinalities. */
export interface NumericProjectiveLinearFamily<IsSemisimple extends boolean> {
  readonly name: string;
  readonly profile: ProjectiveLinearClassProfile;
  readonly isSemisimple: IsSemisimple;
  readonly parameter: ProjectiveLinearParameter;
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
}

/** A regular semisimple family with the original geometric-point constructor. */
export interface ProjectiveLinearClassInfo extends ProjectiveLinearFamily<true> {
  /**
   * Return the geometric point of the marked rational class in the original lattice.
   * Keep rationalRepresentative when its Frobenius transport or class identity is needed.
   * @throws RangeError for invalid fields, periods, collisions or a different scalar stabilizer.
   */
  representative(options: ProjectiveLinearSpecialization): SemisimpleElement;
}

/** Realizable regular semisimple primary and scalar stratum. */
export interface NumericProjectiveLinearClassInfo extends NumericProjectiveLinearFamily<true> {}

/** A marked mixed class with separate semisimple and Jordan-preserving component data. */
export interface ProjectiveLinearJordanRepresentative extends ProjectiveLinearRepresentative {
  /** Semisimple part in the unchanged projective lattice. */
  readonly element: SemisimpleElement;
  /** Connected centralizer of the semisimple part, including its full Frobenius. */
  readonly connectedCentralizer: RootDatumSubcoset;
  /** Scalar symmetries preserving eigenvalues with their multiplicities. */
  readonly semisimpleScalarStabilizer: ProjectiveScalarStabilizer;
  /** Order of the full rational centralizer of the semisimple part alone. */
  readonly semisimpleCentralizerOrder: bigint;
  /** Distinct eigenvalue phases in primary/Frobenius order. */
  readonly eigenvaluePhases: readonly Rational[];
  /** Jordan partition at each distinct eigenvalue, parallel to eigenvaluePhases. */
  readonly unipotentPartitions: readonly (readonly number[])[];
}

/** Arbitrary projective Jordan family stratified by its decoration-preserving rational scalars. */
export interface ProjectiveLinearJordanInfo extends ProjectiveLinearFamily<boolean> {
  /**
   * Return the semisimple part common to the supplied mixed Jordan data.
   * @throws RangeError for invalid fields, periods, collisions or a different scalar stabilizer.
   */
  semisimplePart(options: ProjectiveLinearSpecialization): SemisimpleElement;
  /**
   * Compute the scalar symmetries of the semisimple part, retaining multiplicities.
   * Unipotent partitions can reduce the subgroup returned by scalarStabilizer.
   * @throws RangeError for invalid fields, marks or a different decorated scalar stabilizer.
   */
  semisimpleScalarStabilizer(options: ProjectiveLinearSpecialization): ProjectiveScalarStabilizer;
  /**
   * Mark the mixed class by its semisimple point and exact unipotent partitions.
   * connectedCentralizer belongs to the semisimple part; centralizerOrder belongs to the full class.
   * @throws RangeError for invalid fields, periods, collisions or a different scalar stabilizer.
   */
  rationalRepresentative(
    options: ProjectiveLinearSpecialization,
  ): ProjectiveLinearJordanRepresentative;
}

/** Realizable projective Jordan profile with its exact class and centralizer sizes. */
export interface NumericProjectiveLinearJordanInfo extends NumericProjectiveLinearFamily<boolean> {}

/** Ordered ratios lambda_i/lambda_n in the supplied adjoint type-A lattice. */
export interface ProjectiveLinearFrame {
  readonly group: RootDatum;
  readonly weights: Matrix;
  readonly chain: readonly number[];
}
