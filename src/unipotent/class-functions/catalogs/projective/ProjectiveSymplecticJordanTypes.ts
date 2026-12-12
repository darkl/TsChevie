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
}

/** A nonempty family with formal eigenvalues and an exact finite-field multiplicity. */
export interface NumericProjectiveSymplecticJordanInfo
  extends Omit<ProjectiveSymplecticJordanInfo, 'classMultiplicity'> {
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
}
