import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { GOClass } from '../../irreducible/gso/GSOTypes.js';
import type { OddFieldOrthogonalOuterClass } from '../../irreducible/full-orthogonal/OuterTypes.js';
import type { OrthogonalBlockOrbit } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { SpectrumSpecialization } from '../DeterminantOneDomain.js';
import type { TraceClassCount } from '../projective/ProjectiveTraceCounts.js';
import type { MultiplierSquareClass } from '../SymplecticClassTypes.js';
import type { DecoratedTraceOrbit, TraceOrbitCapacity, TraceOrbitKey } from '../TraceOrbits.js';
import type {
  EvenOrthogonalBlockOrbit,
  EvenOrthogonalJordanProfile,
} from './EvenOrthogonalJordanTypes.js';

/** Choose an odd-field part of GO or full rational PGO. Omit filters for all four components. */
export interface GOClassCatalogOptions {
  /** Defaults to all Jordan classes. The semisimple scope requires identity unipotence. */
  readonly scope?: 'semisimple' | 'all';
  /** Square class of the base-field multiplier. */
  readonly multiplierSquareClass?: MultiplierSquareClass;
  /** Relative determinant det(g)/µⁿ, with −1 on the improper component. */
  readonly determinantSign?: 1 | -1;
}

/** A Jordan profile up to full similitude conjugacy and simultaneous change of the scalar root.
 * For a square multiplier the primary eigenvalues refer to g/c. For a nonsquare they refer to g.
 * The order records the stabilizer of a GO class under multiplication by rational scalars. */
export type GOClassProfile = {
  /** One entry for each distinct nonfixed trace polynomial. */
  readonly primary: readonly DecoratedTraceOrbit[];
  /** Two precisely when g and −g are conjugate in GO, including every rational mark. */
  readonly scalarOrder: 1 | 2;
} & (
  | ({ readonly kind: 'square' } & Omit<EvenOrthogonalJordanProfile, 'primary'>)
  | ({
      readonly kind: 'square-outer';
      /** Either discriminant gives the same GO family. Defaults to +1. */
      readonly minusDiscriminant?: 1 | -1;
    } & Pick<OddFieldOrthogonalOuterClass, 'plusOne' | 'minusOne'>)
  | {
      readonly kind: 'nonsquare';
      /** Either GSO orientation gives the same full GO family. */
      readonly orientation?: 'even' | 'odd';
      /** Native SO label on one quadratic-field return, omitted for identity or no return. */
      readonly returnLabel?: string;
    }
  | {
      readonly kind: 'nonsquare-outer';
      /** Native label on one quadratic-field return, omitted for identity or no return. */
      readonly returnLabel?: string;
    }
);

/** An isometry orbit at a chosen root, before the common similitude action.
 * Each block includes its actual partition, labels and rational columns. */
export type GOClassMark =
  | {
      readonly kind: 'square';
      readonly plusOne?: EvenOrthogonalBlockOrbit;
      readonly minusOne?: EvenOrthogonalBlockOrbit;
      /** The SO orientations fused by the full orthogonal group. */
      readonly orientations: readonly ('unique' | 'even' | 'odd')[];
    }
  | {
      readonly kind: 'square-outer';
      readonly plusOne: OrthogonalBlockOrbit;
      readonly minusOne: OrthogonalBlockOrbit;
      readonly minusDiscriminant: 1 | -1;
    }
  | {
      readonly kind: 'nonsquare';
      readonly exchanged?: EvenOrthogonalBlockOrbit;
      /** GSO orientations fused by the full group, including when there is no return. */
      readonly orientations: readonly ['even', 'odd'];
    }
  | { readonly kind: 'nonsquare-outer'; readonly exchanged: OrthogonalBlockOrbit };

/** Conditions on the field, the signed trace pools and the simultaneous scalar stabilizer. */
export type GOClassExistenceCondition =
  | { readonly kind: 'characteristic-not'; readonly prime: 2 }
  | {
      readonly kind: 'multiplier-square-class';
      readonly squareClass: MultiplierSquareClass;
      readonly multiplier: SymbolicElement;
      readonly squareRoot: SymbolicElement;
    }
  | TraceOrbitCapacity
  | { readonly kind: 'rational-scalar-order'; readonly order: 1 | 2 };

/** Exact field size and phases of the named scalar and primary eigenvalues. */
export type GOClassSpecialization = SpectrumSpecialization;

/** A symbolic family of GO or full rational PGO classes in either even Witt form. */
export interface GOClassInfo {
  /** Stable key independent of the choice of isometry mark, scalar root and ordering of primaries. */
  readonly name: string;
  /** Canonical input for classInfo, retaining the Jordan decorations and scalar order. */
  readonly profile: GOClassProfile;
  /** The relative determinant det(g)/µⁿ. */
  readonly determinantSign: 1 | -1;
  readonly multiplierSquareClass: MultiplierSquareClass;
  readonly isSemisimple: boolean;
  /** The one or two isometry orbits joined by a common similitude at the chosen root. */
  readonly rationalMarks: readonly GOClassMark[];
  /** Whether interchanging the two roots preserves their joint marked orbit. */
  readonly selfDualFixed: boolean;
  /** Number (q−1)/scalarOrder of distinct GO classes over each PGO class in this family. */
  readonly scalarFiber: RationalLaurentPolynomial;
  /** Actual class count in the requested group, including all multipliers for GO. */
  readonly classMultiplicity: TraceClassCount;
  /** Positivity of classMultiplicity enforces the joint effect of all conditions. */
  readonly conditions: readonly GOClassExistenceCondition[];
  /** Formal GO lift for goCharacterExpression or pgoCharacterExpression.
   * Use validateRepresentative to check the family's additional scalar-order condition. */
  readonly parameter: GOClass;
  /** Trace expressions for the free blocks of g/c (square) or g (nonsquare). */
  readonly traceOrbits: readonly TraceOrbitKey[];
  /** Full element centralizer in the requested group, including the rational scalar correction. */
  readonly centralizerOrderPolynomial: LaurentPolynomial;
  /** Exact size of one conjugacy class, integral on every field where it occurs. */
  readonly classSize: RationalLaurentPolynomial;
  /** Test availability at an odd prime power, independently of the choice of eigenvalues.
   * @throws RangeError for an incompatible field. */
  classExists(fieldSize: number | bigint): boolean;
  /** Check the phases for µ, c and x1, x2, … against the whole marked family.
   * @throws RangeError for a wrong field, root, orbit, norm or decorated scalar order. */
  validateRepresentative(options: GOClassSpecialization): void;
}

/** A nonempty GO or PGO family at a specified odd prime power, with formal eigenvalues. */
export interface NumericGOClassInfo extends Omit<GOClassInfo, 'classMultiplicity'> {
  readonly fieldSize: bigint;
  readonly classMultiplicity: bigint;
}
