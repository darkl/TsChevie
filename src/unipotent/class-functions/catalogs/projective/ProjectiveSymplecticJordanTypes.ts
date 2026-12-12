import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { ProjectiveScalarStabilizer } from './ProjectiveLinearTypes.js';
import type { ProjectiveSymplecticJordanParameter } from './ProjectiveSymplecticExpressions.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type {
  SymplecticClassInfo,
  SymplecticClassProfile,
  MultiplierSquareClass,
} from '../SymplecticClassTypes.js';
import type {
  ProjectiveSymplecticCatalogOptions,
  ProjectiveSymplecticClassInfo,
  ProjectiveSymplecticCount,
  ProjectiveSymplecticRepresentative,
  ProjectiveSymplecticSpecialization,
} from './ProjectiveSymplecticTypes.js';

/** A full Jordan profile, modulo one common rational scalar action on its GSp lift. */
export interface ProjectiveSymplecticJordanProfile extends SymplecticClassProfile {
  readonly multiplierSquareClass: MultiplierSquareClass;
  /** Scalars preserving the rational unipotent decoration as well as the semisimple point. */
  readonly scalarOrder: 1 | 2;
}

/** Explicit opt-in to mixed classes; the default factory scope remains regular. */
export interface ProjectiveSymplecticJordanCatalogOptions
  extends ProjectiveSymplecticCatalogOptions {
  readonly scope: 'all';
}

/** Rational action of negation, after the single common nonsquare similitude quotient. */
export interface ProjectiveSymplecticJordanScalarAction {
  /** Whether swapping the two square-root factors preserves their joint rational label orbit. */
  readonly selfDualFixed: boolean;
  /** Index of the multiplier image in the centralizer of the lifted unipotent tuple. */
  readonly similitudeOrbitSize: 1 | 2;
}

/**
 * Image of the rational mixed centralizer in the semisimple scalar component
 * group. Rational Sp decorations can reduce this image even when their
 * geometric Jordan partitions agree. Other unipotent component data remain
 * in classInfo.lift.
 */
export interface ProjectiveSymplecticJordanScalarStabilizer {
  readonly rationalOrder: 1 | 2;
  readonly rationalScalars: readonly Rational[];
  /** Permutation of distinct eigenvalues by the rational scalar generator; identity for order one. */
  readonly generatorPermutation: readonly number[];
}

/** A semisimple torus point together with the rational unipotent decorations marking a mixed class. */
export interface ProjectiveSymplecticJordanRepresentative
  extends Omit<ProjectiveSymplecticRepresentative, 'scalarStabilizer'> {
  readonly classInfo: ProjectiveSymplecticJordanInfo;
  readonly parameter: ProjectiveSymplecticJordanParameter;
  /** Exact normalized phases for the parameter's named variables, reusable in formula.specialize. */
  readonly eigenvalues: Readonly<Record<string, Rational>>;
  /** Connected centralizer of the semisimple part, embedded in the original full lattice with its Frobenius. */
  readonly connectedCentralizer: RootDatumSubcoset;
  /** Distinct eigenvalues in primary/Frobenius/reciprocal order, followed by the rooted self-dual factors. */
  readonly eigenvaluePhases: readonly Rational[];
  /** Full Jordan partition at each distinct eigenvalue, parallel to eigenvaluePhases. */
  readonly unipotentPartitions: readonly (readonly number[])[];
  /** Scalar component group of the semisimple part, retaining eigenvalue multiplicities. */
  readonly semisimpleScalarStabilizer: ProjectiveScalarStabilizer;
  /** Rational scalar image preserving the full mixed decoration, including joint Sp labels. */
  readonly scalarStabilizer: ProjectiveSymplecticJordanScalarStabilizer;
  /** Full rational semisimple centralizer order, including its scalar components. */
  readonly semisimpleCentralizerOrder: bigint;
  /** Full mixed centralizer order; the existing class-size computation stays lazy until requested. */
  readonly centralizerOrder: bigint;
  /** Size of the full mixed class, evaluated lazily from the catalog's exact polynomial. */
  readonly classSize: bigint;
}

/** A mixed rational family. Its centralizer uses the decoration-preserving scalar subgroup. */
export interface ProjectiveSymplecticJordanInfo {
  readonly name: string;
  /** Whether every GL/U and self-dual Sp unipotent decoration is the identity. */
  readonly isSemisimple: boolean;
  readonly profile: ProjectiveSymplecticJordanProfile;
  readonly classMultiplicity: ProjectiveSymplecticCount;
  readonly conditions: ProjectiveSymplecticClassInfo['conditions'];
  /** Covering GSp data, retaining geometric partitions and exact rational Sp labels. */
  readonly lift: SymplecticClassInfo;
  readonly rationalScalarAction: ProjectiveSymplecticJordanScalarAction;
  /** Lazy covering marks and exact rational decorations for the original-lattice formula API. */
  readonly parameter: ProjectiveSymplecticJordanParameter;
  /** Full rational projective centralizer of the mixed element, evaluated lazily. */
  readonly centralizerOrder: LaurentPolynomial;
  readonly classSize: RationalLaurentPolynomial;
  /** Test availability separately from any character formula or torus intersection. */
  classExists(fieldSize: number | bigint): boolean;
  /**
   * Resolve a marked mixed class in the original projective lattice. The element
   * is its semisimple part; exact partitions and joint rational Sp-label orbits
   * remain on classInfo. Marking builds no Green table; full mixed orders stay lazy.
   * @throws RangeError for invalid fields, collisions, norms or a different decorated scalar order.
   * @example
   * const G = projectiveSymplecticClassTypes(rootdatum('psp',2), {scope:'all'});
   * const c = G.classInfo({primary:[],selfDual:[{root:'plus',rank:1,unipotentLabel:'2(11)'}],multiplierSquareClass:'square',scalarOrder:1});
   * c.rationalRepresentative({fieldSize:3,eigenvalues:{mu:0,rho:0}}).scalarStabilizer.rationalOrder; // 1
   */
  rationalRepresentative(
    options: ProjectiveSymplecticSpecialization,
  ): ProjectiveSymplecticJordanRepresentative;
}

/** A nonempty family with formal eigenvalues and an exact finite-field multiplicity. */
export interface NumericProjectiveSymplecticJordanInfo
  extends Omit<ProjectiveSymplecticJordanInfo, 'classMultiplicity'> {
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
}
