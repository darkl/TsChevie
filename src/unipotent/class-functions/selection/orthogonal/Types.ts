import type { OrthogonalExtension } from '../../irreducible/full-orthogonal/OuterTypes.js';
import type { GOGraphAction } from '../../irreducible/gso/GSOTypes.js';
import type { EvenOrthogonalOuterMark } from '../../catalogs/outer-orthogonal/OuterClassTypes.js';
import type { DecoratedTraceOrbit } from '../../catalogs/TraceOrbits.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import type { OrdinaryMultiplierSolution, OrdinarySymplecticSlot } from '../symplectic/Types.js';
import type { OrdinaryPolynomial } from '../Types.js';

/** Natural dimension at least three. Image groups use rational isometry lifts.
 * PSO and PGO use all rational adjoint points. At odd dimension use the split frame. */
export type OrdinaryOrthogonalGroup = {
  readonly kind: 'orthogonal';
  readonly group: 'SO' | 'O' | 'GSO' | 'GO' | 'PSO' | 'PGO' | 'PSO-image' | 'PO-image';
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
} & ({ readonly characteristic: 2 } | { readonly characteristic: 0; readonly qMod4: 1 | 3 });

/** Local vector frame of a fixed dual SO symbol before a global fork reversal. */
export interface OrdinaryOrthogonalCore {
  readonly rank: number;
  readonly form: 'split' | 'nonsplit';
  readonly characterIndex: number;
  readonly degenerate: boolean;
}

/** SO source and its Clifford choices. A negative-only fixed factor uses
 * the free starts before the spinor twist. Both extension signs refer
 * to the indicated multiplier exponent, including a dependent one. */
export interface OrdinaryOrthogonalDual {
  readonly kind: 'orthogonal-dual';
  readonly slots: readonly OrdinarySymplecticSlot[];
  readonly positive?: OrdinaryOrthogonalCore;
  readonly negative?: OrdinaryOrthogonalCore;
  readonly spinorTwist: boolean;
  readonly orientation?: 'even' | 'odd';
  readonly constituent?: '+' | '-';
  readonly connectedExtension?: OrthogonalExtension;
  readonly extension?: OrthogonalExtension;
  readonly graphAction?: GOGraphAction;
  /** Use offset + weights·k modulo two for the finite images. */
  readonly offset?: OrdinaryPolynomial;
  readonly weights?: readonly number[];
  readonly multiplier?: OrdinaryMultiplierSolution;
}

/** Fixed-space data on the chosen lift. Odd-dimensional primary spaces
 * carry a discriminant mark. A quadratic return has one marked block. */
export interface OrdinaryOrthogonalBlock {
  readonly rank: number;
  readonly form?: 'split' | 'nonsplit';
  /** Connected Green component on the representative of the full local orbit. */
  readonly componentIndex?: number;
  /** Canonical local isometry label. In a split orbit use the tuple in representatives for the selected orientation. */
  readonly label: string;
  readonly partition: readonly number[];
  readonly epsilonZeroParts?: readonly number[];
  readonly discriminantSign?: 1 | -1;
}

/** A marked family in dimension 2n. On an odd-field nonsquare lift the
 * slots belong to g. In the remaining charts they belong to the isometry g/c. */
export interface OrdinaryOrthogonalClass {
  readonly kind: 'orthogonal-class';
  readonly slots: readonly DecoratedTraceOrbit[];
  readonly tracePairs: readonly (readonly EigenvalueExpression[])[];
  /** The relative determinant at odd q and the Dickson sign at even q. */
  readonly component: 1 | -1;
  readonly multiplierSquareClass?: 'square' | 'nonsquare';
  readonly plusOne?: OrdinaryOrthogonalBlock;
  readonly minusOne?: OrdinaryOrthogonalBlock;
  readonly exchanged?: OrdinaryOrthogonalBlock;
  readonly fixed?: EvenOrthogonalOuterMark;
  readonly fixedForm?: 'split' | 'nonsplit';
  readonly orientation?: 'unique' | 'even' | 'odd';
  /** Simultaneous presentations of the same joint rational mark. */
  readonly representatives?: readonly (readonly string[])[];
  /** Whether exchanging the two fixed spaces preserves the joint isometry labels. */
  readonly selfDualFixed?: boolean;
  /** Stabilizer under scalar negation, including the proper frame. */
  readonly scalarOrder?: 1 | 2;
  /** Stabilizer after forgetting the proper frame. */
  readonly fullScalarOrder?: 1 | 2;
  /** A scalar or graph operation joins the two proper frames. */
  readonly fused?: boolean;
}
