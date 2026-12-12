import type { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import type { ProjectiveScalarStabilizer } from './ProjectiveLinearTypes.js';
import type { UnitaryJordanParameter } from '../UnitaryClassCatalog.js';
import type { SpectrumSpecialization } from '../DeterminantOneDomain.js';
import type { DeterminantCount } from '../DeterminantCounts.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type {
  ProjectiveLinearClassProfile,
  ProjectiveLinearClassInfo,
  ProjectiveLinearRepresentative,
  NumericProjectiveLinearClassInfo,
} from './ProjectiveLinearTypes.js';

/** Exact count polynomials active when their order divides q+1. */
export type ProjectiveUnitaryCount = DeterminantCount;

/** Distinct inverse-Frobenius primary orbits and their norm-one rational scalar stabilizer. */
export interface ProjectiveUnitaryClassProfile extends ProjectiveLinearClassProfile {
  /** Order of the norm-one scalar subgroup preserving the spectrum, a divisor of n. */
  readonly scalarOrder: number;
}

/** A regular unitary lift marked before its common norm-one scalar quotient. */
export interface ProjectiveUnitaryParameter {
  readonly kind: 'projective-unitary';
  /** Exact periods under x -> x^(-q), with the containing fields and odd-degree norms retained. */
  readonly primary: UnitaryJordanParameter['primary'];
  /** Required rational stabilizer among the q+1 norm-one scalars. */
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

/** A regular semisimple PGU family with exact rational scalar strata. */
export interface ProjectiveUnitaryClassInfo
  extends Omit<
    ProjectiveLinearClassInfo,
    'profile' | 'parameter' | 'rationalRepresentative' | 'classMultiplicity'
  > {
  readonly profile: ProjectiveUnitaryClassProfile;
  readonly parameter: ProjectiveUnitaryParameter;
  /** Number of rational classes on this norm-one scalar stratum, with active orders dividing q+1. */
  readonly classMultiplicity: ProjectiveUnitaryCount;
  /**
   * Return the geometric point in the original projective lattice after validating its unitary marks.
   * Use rationalRepresentative when the lift label and Frobenius transport are needed.
   * @throws RangeError for invalid fields, periods, norms or scalar strata.
   */
  representative(options: ProjectiveUnitarySpecialization): SemisimpleElement;
  /**
   * Compute geometric scalar symmetries, their -q Frobenius action and norm-one rational subgroup.
   * @throws RangeError for invalid marks or a different rational scalar stabilizer.
   */
  scalarStabilizer(options: ProjectiveUnitarySpecialization): ProjectiveScalarStabilizer;
  /**
   * Mark an individual rational class, including its -q action on scalar components.
   * @throws RangeError for invalid fields, periods, norms or a different rational scalar stabilizer.
   */
  rationalRepresentative(options: ProjectiveUnitarySpecialization): ProjectiveUnitaryRepresentative;
}

/** A realizable regular PGU family with exact class and centralizer sizes at q. */
export interface NumericProjectiveUnitaryClassInfo
  extends Omit<NumericProjectiveLinearClassInfo, 'profile' | 'parameter'> {
  readonly profile: ProjectiveUnitaryClassProfile;
  readonly parameter: ProjectiveUnitaryParameter;
}
