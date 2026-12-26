import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { OddFieldOrthogonalOuterClass } from '../full-orthogonal/OuterTypes.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import type {
  EvenOrthogonalJordanBlock,
  EvenOrthogonalJordanParameter,
} from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type {
  SignedJordanCycle,
  OddOrthogonalPlusBlock,
  EvenOrthogonalRegularCycleParameter,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';

/** An irreducible of the full connected similitude group at odd q. */
export interface GSOCharacter {
  /** A constituent on SO. Either mark gives the same induced character for a pair. */
  readonly orthogonal: OrthogonalJordanCharacter;
  /** A character of the multiplier, the last free coordinate. */
  readonly multiplierCharacter: string;
  /** +1 uses the marked torus lift. −1 twists it by the quadratic multiplier. */
  readonly extension: 1 | -1 | 'induced';
}

/** On a square multiplier use the rational isometry g/c in the original SO frame. */
export interface GSOSquareClass {
  readonly kind: 'square';
  readonly multiplier: SymbolicElement;
  /** A base-field c satisfying c²=μ. */
  readonly scalarRoot: SymbolicElement;
  readonly orthogonal: EvenOrthogonalJordanParameter | EvenOrthogonalRegularCycleParameter;
}

/** A nonsquare proper similitude. The signed primaries use x ↦ μ/x on g itself. */
export interface GSONonsquareClass {
  readonly kind: 'nonsquare';
  readonly multiplier: SymbolicElement;
  /** Mark c in the quadratic extension with c²=μ and c^q=−c. */
  readonly scalarRoot: SymbolicElement;
  /** Distinct GL or unitary primaries with their Jordan partitions. */
  readonly cycles: readonly SignedJordanCycle[];
  /** One eigenspace over F_(q²). Frobenius determines the opposite eigenspace. */
  readonly exchanged?: EvenOrthogonalJordanBlock;
  /** Orientation in the ordered signed frame, with c first on each exchanged pair. */
  readonly orientation: 'even' | 'odd';
}

/** An odd-q outer GO class of nonsquare multiplier in either vector form. */
export interface GONonsquareOuterClass {
  readonly multiplier: SymbolicElement;
  /** A quadratic-field c with c²=μ and c^q=−c. */
  readonly scalarRoot: SymbolicElement;
  /** Eigenvalues of g away from ±c, with arbitrary Jordan partitions on one reciprocal half. */
  readonly cycles: readonly SignedJordanCycle[];
  /** One return space of dimension 2r+1 over F_(q²), including a line at r=0. */
  readonly exchanged: OddOrthogonalPlusBlock;
}

/** A supplied odd-field GO class with its determinant component and multiplier domain distinguished. */
export type GOClass =
  | { readonly kind: 'connected'; readonly class: GSOSquareClass | GSONonsquareClass }
  | {
      readonly kind: 'square-outer';
      readonly multiplier: SymbolicElement;
      /** Base-field c with c^2=multiplier. */
      readonly scalarRoot: SymbolicElement;
      readonly orthogonal: OddFieldOrthogonalOuterClass;
    }
  | ({ readonly kind: 'nonsquare-outer' } & GONonsquareOuterClass);

/** The same proper and improper GO classes for the separate Clifford induction entry point. */
export type GOInducedClass = GOClass;

/** Certified GO extensions on the nonsquare outer component. */
export interface GONonsquareOuterCharacter {
  /** polar-r and polar-s are the singular-line summands with nonperpendicular
   * adjacency eigenvalues epsilon*q^(n-2) and -epsilon*q^(n-1), respectively.
   * polar-r-dual and polar-s-dual are their ordered Alvis–Curtis partners.
   * All four accept arbitrary supplied Jordan classes for n >= 3. */
  readonly row: 'trivial' | 'steinberg' | 'polar-r' | 'polar-s' | 'polar-r-dual' | 'polar-s-dual';
  /** +1 selects the canonical trace, using the actual singular-line permutation
   * action for polar rows. Their duals use the summands in trivial-line induction
   * with canonical quotient Steinberg. −1 tensors by the component character. */
  readonly extension: 1 | -1;
  /** Name of the base-field multiplier character, the only coordinate of an unweighted row. */
  readonly multiplierCharacter: string;
}

/** Canonical singular-line induction with a trivial, Steinberg, polar or dual polar quotient fibre. */
export interface GOWeightedLineCharacter {
  /** weighted-line and weighted-line-steinberg use trivial and Steinberg quotient fibres.
   * weighted-line-polar-r and weighted-line-polar-s use the ordered polar fibres.
   * Their -dual variants use the canonical Alvis–Curtis partners on the quotient.
   * The first two require ambient rank at least three, all polar fibres rank at least four. */
  readonly row:
    | 'weighted-line'
    | 'weighted-line-steinberg'
    | 'weighted-line-polar-r'
    | 'weighted-line-polar-s'
    | 'weighted-line-polar-r-dual'
    | 'weighted-line-polar-s-dual';
  /** Name of the nontrivial base-field character on the line scalar.
   * Quadratic characters are allowed. This is a GSO irreducible label. */
  readonly lineCharacter: string;
  /** Name of the independent base-field multiplier character. */
  readonly multiplierCharacter: string;
  /** +1 uses induction with the canonical quotient action on L-perp/L.
   * Steinberg uses its canonical extension. Polar fibres use the ordered permutation
   * constituents or their canonical duals and require ambient rank at least four.
   * −1 applies the component twist. */
  readonly extension: 1 | -1;
}

/** An ordered extension of a graph-invariant unipotent GSO character at odd q. */
export interface GOUnipotentCharacter {
  /** Evaluate the complete single-symbol unipotent family, including nonuniform columns. */
  readonly row: 'unipotent';
  /** Native unipotentCharacters index in the supplied vector Witt form.
   * Degenerate D symbols have graph-noninvariant restrictions and use Clifford induction. */
  readonly characterIndex: number;
  /** +1 restricts to the ordered O extension. −1 tensors by det/mu^n. */
  readonly extension: 1 | -1;
  /** Name of the base-field multiplier character, the only free coordinate. */
  readonly multiplierCharacter: string;
}

/** An ordered extension of a graph-invariant ordinary GSO character at odd q. */
export interface GOOrdinaryCharacter {
  /** Use both fixed symbols and all free GL and unitary primary labels. */
  readonly row: 'ordinary';
  /** Marked GSO lift. Its own extension sign is the independent quadratic multiplier twist.
   * For a connected induced pair either SO constituent gives the same lift. */
  readonly connected: GSOCharacter;
  /** +1 restricts to the ordered O extension over the marked row, or over the plus
   * constituent and its conjugate for a pair. −1 tensors by det/mu^n. */
  readonly extension: 1 | -1;
}

/** Graph conjugation fixes the GSO character or changes its SO orientation or multiplier lift. */
export type GOGraphAction = 'invariant' | 'orientation' | 'multiplier';

/** An odd-field GO label on every component. A signed extension fixes its ordered
 * restriction to O. Use 'induced' at this level exactly for a graph pair of GSO rows. */
export type GOCharacter =
  | GOOrdinaryCharacter
  | {
      readonly row: 'ordinary';
      /** Either member of the graph pair. Its connected lift is part of the label. */
      readonly connected: GSOCharacter;
      readonly extension: 'induced';
    };

/** All GO rows supported on the odd-q nonsquare outer component. */
export type GOOuterCharacter =
  | GONonsquareOuterCharacter
  | GOWeightedLineCharacter
  | GOUnipotentCharacter
  | GOOrdinaryCharacter;

/** General ordinary and unipotent degrees allow rational coefficients. Fixed canonical rows retain integral degrees. */
export type GOOuterCharacterDegree<C extends GOOuterCharacter> = C extends
  | GOUnipotentCharacter
  | GOOrdinaryCharacter
  ? ValuePolynomial
  : LaurentPolynomial;
