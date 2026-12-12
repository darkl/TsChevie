import type { ProjectiveSymplecticParameter } from './ProjectiveSymplecticExpressions.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import type { SemisimpleElement } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import type { SpectrumSpecialization } from '../DeterminantOneDomain.js';
import type {
  MultiplierSquareClass,
  SymplecticClassExistenceCondition,
  SymplecticClassInfo,
} from '../SymplecticClassTypes.js';
import type { SignedTraceOrbit } from '../TraceOrbits.js';
import type { ProjectiveScalarStabilizer } from './ProjectiveLinearTypes.js';

/** A regular trace profile in the full rational adjoint symplectic group. */
export interface ProjectiveSymplecticClassProfile {
  /** One primitive trace polynomial per entry; equal entries denote distinct polynomials. */
  readonly primary: readonly SignedTraceOrbit[];
  /** Rational lift invariant modulo squares, retained after taking the common scalar quotient. */
  readonly multiplierSquareClass: MultiplierSquareClass;
  /** Order of the simultaneous rational scalar stabilizer; characteristic two requires one. */
  readonly scalarOrder: 1 | 2;
}

/** Exact polynomial on one inspectable field-size congruence branch. */
export type ProjectiveSymplecticCountBranch =
  | { readonly modulus: 4; readonly residue: 1 | 3; readonly polynomial: RationalLaurentPolynomial }
  | { readonly modulus: 1; readonly residue: 0; readonly polynomial: RationalLaurentPolynomial };

/** q-free count, with the q mod 4 correction for the trace-zero primary visible to callers. */
export interface ProjectiveSymplecticCount {
  readonly characteristic: 0 | 2;
  readonly branches: readonly ProjectiveSymplecticCountBranch[];
  /** Evaluate the unique active branch at a compatible prime power. @throws RangeError for another characteristic. */
  evaluate(fieldSize: number | bigint): Rational;
}

/** Marked lift using the same mu and x1, x2, ... variables as info.lift.parameter. */
export type ProjectiveSymplecticSpecialization = SpectrumSpecialization;

/** Rational class identity and its actual connected-centralizer Frobenius. */
export interface ProjectiveSymplecticRepresentative {
  readonly group: RootDatum;
  readonly fieldSize: bigint;
  /** Geometric torus point in the original adjoint lattice; it does not by itself identify the rational class. */
  readonly element: SemisimpleElement;
  /** Ambient word w with wF(element)=element, selected from the marked signed cycles. */
  readonly frobeniusWord: readonly number[];
  readonly connectedCentralizer: RootDatumSubcoset;
  /** Scalar components must preserve both the spectrum and the multiplier. */
  readonly scalarStabilizer: ProjectiveScalarStabilizer;
  /** Rational class key within one catalog, including the multiplier's weight-two scalar covariance. */
  readonly rationalKey: string;
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
}

/** A family of regular classes, including separate rational lift and scalar strata. */
export interface ProjectiveSymplecticClassInfo {
  readonly name: string;
  readonly profile: ProjectiveSymplecticClassProfile;
  readonly classMultiplicity: ProjectiveSymplecticCount;
  /** Primary supplies and lift/scalar constraints; positivity of classMultiplicity is the complete availability criterion. */
  readonly conditions: readonly (
    | SymplecticClassExistenceCondition
    | { readonly kind: 'rational-scalar-order'; readonly order: 1 | 2 }
  )[];
  /** Existing fixed-multiplier GSp class metadata, constructed lazily; its parameter uses the covering lattice. */
  readonly lift: SymplecticClassInfo;
  /** Marked regular adjoint formula input, with the rational scalar and multiplier branch. */
  readonly parameter: ProjectiveSymplecticParameter;
  readonly connectedOrderPolynomial: LaurentPolynomial;
  /** Full projective rational centralizer, including scalar components once. */
  readonly centralizerOrder: LaurentPolynomial;
  /** Size of one class, integral whenever the family is realizable. */
  readonly classSize: RationalLaurentPolynomial;
  /** Test availability independently of torus intersection or character values. @throws RangeError for an incompatible field. */
  classExists(fieldSize: number | bigint): boolean;
  /** Resolve exact phases, scalar components and rational Frobenius. @throws RangeError for invalid periods, collisions, multiplier or scalar strata. */
  rationalRepresentative(
    options: ProjectiveSymplecticSpecialization,
  ): ProjectiveSymplecticRepresentative;
}

/** Nonempty family at a selected field; the lift eigenvalues remain formal. */
export interface NumericProjectiveSymplecticClassInfo
  extends Omit<ProjectiveSymplecticClassInfo, 'classMultiplicity'> {
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
}

/** The ordinary branch is odd characteristic; 2 selects the unique-square-root branch. */
export interface ProjectiveSymplecticCatalogOptions {
  readonly characteristic?: 0 | 2;
}

/** Original-lattice certificate shared by counting and marked class construction. */
export interface ProjectiveSymplecticFrame {
  readonly group: RootDatum;
  readonly rootOrder: readonly number[];
  /** Rows of original X in natural GSp weights (lambda_1,...,lambda_n,mu). */
  readonly coveringWeights: Matrix;
  /** Integral rows 2*lambda_i-mu in the original adjoint lattice. */
  readonly doubledWeights: Matrix;
}
