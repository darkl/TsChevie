import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import type {
  EvenOrthogonalJordanBlock,
  EvenOrthogonalJordanParameter,
} from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type {
  SignedJordanCycle,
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
