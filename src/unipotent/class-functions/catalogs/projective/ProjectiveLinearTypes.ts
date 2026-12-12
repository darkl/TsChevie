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
  /** Distinct irreducible factors with partition [1], in either input order. */
  readonly primary: GeneralLinearClassType;
  /** Order of the F_q× subgroup preserving the unordered spectrum, a positive divisor of n. */
  readonly scalarOrder: number;
}

/** Marked lift to GL, with the scalar quotient retained as a separate condition. */
export interface ProjectiveLinearParameter {
  readonly kind: 'projective-linear';
  readonly primary: readonly (GeneralLinearPrimaryType & { readonly element: SymbolicElement })[];
  /** Required rational scalar stabilizer, tested after choosing the field and marks. */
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
  /** Order of the full geometric component group, including non-F_q scalars. */
  readonly geometricOrder: number;
  /** Order of its F_q-rational subgroup, gcd(geometricOrder,q−1). */
  readonly rationalOrder: number;
  /** Frobenius sends a generator to this power modulo geometricOrder. Zero for the trivial group. */
  readonly frobeniusPower: number;
  /** Phases of the geometric scalar subgroup, in consecutive generator powers. */
  readonly scalars: readonly Rational[];
  /** Phases of the base-field subgroup, in consecutive generator powers. */
  readonly rationalScalars: readonly Rational[];
  /** Multiplication by exp(2πi/geometricOrder) on the ordered lifted eigenvalues. */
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

/** One symbolic family stratified by the rational scalar stabilizer of a regular GL lift. */
export interface ProjectiveLinearClassInfo {
  readonly name: string;
  readonly profile: ProjectiveLinearClassProfile;
  readonly isSemisimple: true;
  readonly parameter: ProjectiveLinearParameter;
  readonly conditions: readonly (LinearOrbitSupply | ProjectiveScalarCondition)[];
  /** Number of rational PGL classes after the common base-field scalar quotient. */
  readonly classMultiplicity: ProjectiveLinearCount;
  /** Full rational centralizer order on this scalar stratum. */
  readonly centralizerOrder: LaurentPolynomial;
  /** Individual class size, integral whenever this stratum is realizable. */
  readonly classSize: RationalLaurentPolynomial;
  /**
   * Test profile and scalar-stratum availability without choosing individual eigenvalues.
   * @throws RangeError for an invalid finite field size.
   */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Return the geometric point of the marked rational class in the original lattice.
   * Keep rationalRepresentative when the Frobenius transport or class identity is needed.
   * @throws RangeError for invalid fields, periods, collisions or a different scalar stabilizer.
   */
  representative(options: ProjectiveLinearSpecialization): SemisimpleElement;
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
export interface NumericProjectiveLinearClassInfo {
  readonly name: string;
  readonly profile: ProjectiveLinearClassProfile;
  readonly isSemisimple: true;
  readonly parameter: ProjectiveLinearParameter;
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
}

/** Ordered ratios lambda_i/lambda_n in the supplied adjoint type-A lattice. */
export interface ProjectiveLinearFrame {
  readonly group: RootDatum;
  readonly weights: Matrix;
  readonly chain: readonly number[];
}
