import type { Word } from '../../../coxeter/Coxeter.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { MultivariateLaurentPolynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type {
  IndexedHeckeRepresentation,
  HeckeRepresentationColumn,
} from '../../representation/Types.js';
import type { WeylCharacterRow, WeylCharacterTable, WeylTableIndex } from '../Types.js';

/** Native normalization on one cycle of irreducible Cartan components. */
export interface WeylPreferredLabel {
  readonly components: readonly number[];
  readonly family: 'split' | '2A' | '2D' | '3D4' | '2E6';
  /** Local preferred label; 2D retains the ordered preferred B bipartition. */
  readonly label: string;
}
/** Actual sparse matrices, distinct from source-table trace formulas. */
export interface PreferredWeylModel extends IndexedHeckeRepresentation {
  readonly extension: PreferredWeylExtension;
  /** Column of Phi, with Phi^-1 rho(s) Phi = rho(diagram[s]). */
  phiColumn(source: number): HeckeRepresentationColumn;
  /** Column of rho(w) Phi, computed from the action. */
  cosetColumn(word: Word, source: number): HeckeRepresentationColumn;
  /** Matrix-derived trace of rho(w) Phi; the result is an exact constant polynomial. */
  traceCoset(word: Word): MultivariateLaurentPolynomial;
}
/** Lusztig's preferred extension of one invariant ordinary irreducible.
 * Traces need no matrix construction. Matrix operations retain the existing
 * safe-integer basis dimension contract and never allocate dense matrices implicitly. */
export interface PreferredWeylExtension {
  readonly characters: WeylCosetCharacters;
  readonly row: WeylCharacterRow;
  readonly preferredLabels: readonly WeylPreferredLabel[];
  /** Exact preferred trace on w times the normalized forward phi. */
  trace(word: Word): bigint;
  /** Construct sparse generator and Phi actions only when requested. */
  model(): Promise<PreferredWeylModel>;
}
/** Preferred ordinary extensions indexed by the unchanged ordinary Weyl rows.
 * Noninvariant rows have no extension and are rejected explicitly. This
 * interface does not assign a dense native coset character/class axis. */
export interface WeylCosetCharacters {
  readonly coset: RootDatumCoset;
  readonly ordinary: WeylCharacterTable;
  /** Forward simple-root permutation stored by RootDatumCoset.phi. */
  readonly diagram: readonly number[];
  /** Order on the Weyl diagram, independent of extra central-lattice action. */
  readonly diagramOrder: number;
  /** Row of chi composed with the forward diagram action. */
  rowImage(row: WeylTableIndex): bigint;
  /** Whether the row is fixed by the diagram action. */
  isInvariant(row: WeylTableIndex): boolean;
  /** Select the preferred extension; reject rows outside the invariant domain. */
  extension(row: WeylTableIndex): PreferredWeylExtension;
}
