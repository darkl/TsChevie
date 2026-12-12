import type { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import type { UnitaryClassProfile, UnitaryJordanParameter } from '../UnitaryClassCatalog.js';
import type { SpectrumSpecialization } from '../DeterminantOneDomain.js';
import type { DeterminantCount } from '../DeterminantCounts.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type {
  ProjectiveScalarStabilizer,
  ProjectiveLinearClassProfile,
  ProjectiveLinearFamily,
  ProjectiveLinearRepresentative,
  ProjectiveLinearJordanRepresentative,
  NumericProjectiveLinearFamily,
} from './ProjectiveLinearTypes.js';

/** Exact count polynomials active when their order divides q+1. */
export type ProjectiveUnitaryCount = DeterminantCount;

/** Distinct inverse-Frobenius primaries with their Jordan-preserving norm-one scalar subgroup. */
export interface ProjectiveUnitaryClassProfile extends ProjectiveLinearClassProfile {
  /** Distinct x -> x^(-q) orbits, each with the partition on one eigenspace. */
  readonly primary: UnitaryClassProfile['primary'];
  /** Order of the rational norm-one scalars preserving every partition, a divisor of n. */
  readonly scalarOrder: number;
}

/** A unitary Jordan lift marked before its common norm-one scalar quotient. */
export interface ProjectiveUnitaryParameter {
  readonly kind: 'projective-unitary';
  /** Exact periods under x -> x^(-q), with the containing fields and odd-degree norms retained. */
  readonly primary: UnitaryJordanParameter['primary'];
  /** Required rational stabilizer among the q+1 norm-one scalars, including Jordan decorations. */
  readonly scalarOrder: number;
  /** Exact periods and disjointness, independently of the scalar stratum. */
  readonly conditions: readonly SymbolicClassCondition[];
}

/** Finite field and nonzero eigenvalues as exact multiplicative phases in Q/Z. */
export type ProjectiveUnitarySpecialization = SpectrumSpecialization;

/** One rational projective unitary class and its full embedded torus Frobenius. */
export interface ProjectiveUnitaryRepresentative extends ProjectiveLinearRepresentative {
  /** Unordered inverse-Frobenius spectrum modulo common norm-one scalars; compare within one catalog. */
  readonly rationalKey: string;
}

/** Common symbolic PGU family data for regular or arbitrary Jordan profiles. */
export interface ProjectiveUnitaryFamily<S extends boolean>
  extends Omit<
    ProjectiveLinearFamily<S>,
    'profile' | 'parameter' | 'classMultiplicity' | 'rationalRepresentative'
  > {
  readonly profile: ProjectiveUnitaryClassProfile;
  readonly parameter: ProjectiveUnitaryParameter;
  /**
   * Exact q-free count on this norm-one scalar stratum.
   * Sum terms whose order divides q+1; a positive result means this family exists.
   */
  readonly classMultiplicity: ProjectiveUnitaryCount;
  /**
   * Mark one rational class in the original lattice, retaining the full wF action.
   * @throws RangeError for invalid fields, periods, norms or a different decorated scalar subgroup.
   */
  rationalRepresentative(options: ProjectiveUnitarySpecialization): ProjectiveUnitaryRepresentative;
  /**
   * Compute geometric Jordan-preserving scalar symmetries, their -q action and rational subgroup.
   * @throws RangeError for invalid marks or a different rational scalar stabilizer.
   */
  scalarStabilizer(options: ProjectiveUnitarySpecialization): ProjectiveScalarStabilizer;
}

/** A regular semisimple PGU family with exact rational scalar strata. */
export interface ProjectiveUnitaryClassInfo extends ProjectiveUnitaryFamily<true> {
  /**
   * Return the geometric point in the original projective lattice after validating its unitary marks.
   * Use rationalRepresentative when the lift label and Frobenius transport are needed.
   * @throws RangeError for invalid fields, periods, norms or scalar strata.
   */
  representative(options: ProjectiveUnitarySpecialization): SemisimpleElement;
}

/** A mixed PGU label with semisimple and decoration-preserving components kept separately. */
export interface ProjectiveUnitaryJordanRepresentative
  extends ProjectiveLinearJordanRepresentative {
  /** Exact decorated inverse-Frobenius spectrum modulo one common norm-one scalar. */
  readonly rationalKey: string;
}

/** All PGU Jordan families, stratified by their full decoration-preserving scalar subgroup. */
export interface ProjectiveUnitaryJordanInfo extends ProjectiveUnitaryFamily<boolean> {
  /**
   * Return the semisimple point of the marked mixed class in the unchanged projective lattice.
   * @throws RangeError for invalid fields, periods, norms or decorated scalar strata.
   */
  semisimplePart(options: ProjectiveUnitarySpecialization): SemisimpleElement;
  /**
   * Compute scalar symmetries preserving eigenspace multiplicities alone.
   * This group can be larger than scalarStabilizer when partitions differ.
   * @throws RangeError for invalid marks or a different decorated scalar subgroup.
   */
  semisimpleScalarStabilizer(options: ProjectiveUnitarySpecialization): ProjectiveScalarStabilizer;
  /**
   * Return the semisimple point, attached Jordan partitions and full rational class identity.
   * connectedCentralizer belongs to the semisimple part; centralizerOrder belongs to the mixed class.
   * @throws RangeError for invalid fields, periods, norms or decorated scalar strata.
   */
  rationalRepresentative(
    options: ProjectiveUnitarySpecialization,
  ): ProjectiveUnitaryJordanRepresentative;
}

/** Realizable PGU family with exact class multiplicity, individual size and full centralizer order. */
export interface NumericProjectiveUnitaryFamily<S extends boolean>
  extends Omit<NumericProjectiveLinearFamily<S>, 'profile' | 'parameter'> {
  readonly profile: ProjectiveUnitaryClassProfile;
  readonly parameter: ProjectiveUnitaryParameter;
}

/** A realizable regular PGU family at q. */
export interface NumericProjectiveUnitaryClassInfo extends NumericProjectiveUnitaryFamily<true> {}

/** A realizable arbitrary PGU Jordan family at q. */
export interface NumericProjectiveUnitaryJordanInfo
  extends NumericProjectiveUnitaryFamily<boolean> {}
