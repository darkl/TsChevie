import type { GSOSquareClass, GSONonsquareClass, GONonsquareOuterClass } from '../GSOTypes.js';
import type { OddFieldOrthogonalOuterClass } from '../../full-orthogonal/OuterTypes.js';
import type { SymbolicElement } from '../../../symbolic/SymbolicElementTypes.js';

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
