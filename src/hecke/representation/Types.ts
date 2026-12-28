import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeElement } from '../HeckeElement.js';
import type { HeckeCharacterTable } from '../characters/HeckeCharacterTable.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';

/** Immutable square matrix of Laurent polynomials. Rows are targets, columns are sources. */
export type HeckeRepresentationMatrix = readonly (readonly MultivariateLaurentPolynomial[])[];

/** Exact class-lift traces with a certified expansion in a specified ordered table. */
export interface HeckeRepresentationCharacter {
  /** Ordered table on the same Hecke algebra, including its splitting choices. */
  readonly table: HeckeCharacterTable;
  /** Generic traces in table.classWords order. */
  readonly values: readonly MultivariateLaurentPolynomial[];
  /**
   * When present, these zero-based columns were computed from the action
   * and certify the E8 factor(s). Other values use certified table entries.
   * When absent, every column was traced from the representation.
   */
  readonly matrixColumns?: readonly number[];
  /** Nonnegative integral multiplicities in table.rowParameters order. */
  readonly multiplicities: readonly number[];
  /** Zero-based ordered rows, each repeated according to its multiplicity. */
  readonly constituents: readonly number[];
}

/** An exact matrix representation in the parent algebra's generator normalization. */
export interface HeckeRepresentation {
  /** Parent algebra with its original generator frame. */
  readonly algebra: HeckeAlgebra;
  /** Number of basis vectors in the representation. */
  readonly dimension: number;
  /** All simple-generator matrices in the ambient Coxeter order, computed on request. */
  readonly generators: readonly HeckeRepresentationMatrix[];
  /** Matrix of one simple generator in the parent normalization. */
  generator(s: number): HeckeRepresentationMatrix;
  /**
   * Matrix of a written generator product, or a linear combination from this parent.
   * For a group word w use matrix(algebra.basis(w)) to reduce it first.
   */
  matrix(input: Word | HeckeElement): HeckeRepresentationMatrix;
  /** Trace from the action itself, including when character() uses a table certificate. */
  trace(input: Word | HeckeElement): MultivariateLaurentPolynomial;
  /**
   * Certify the expansion by exact class traces. For an E8 certificate or a product
   * involving it, matrixColumns lists the lifts computed entirely by matrix actions.
   * An explicit table must have the same parent and compatible splitting choices.
   */
  character(table?: HeckeCharacterTable): HeckeRepresentationCharacter;
}

/** One sparse column, in increasing target row order, omitting exact zeros. */
export type HeckeRepresentationColumn = readonly {
  readonly row: number;
  readonly coefficient: MultivariateLaurentPolynomial;
}[];

/** A representation that can act on one basis vector without a dense matrix. */
export interface IndexedHeckeRepresentation extends HeckeRepresentation {
  /** Image of source under a written product or a same-parent linear combination. */
  column(input: Word | HeckeElement, source: number): HeckeRepresentationColumn;
}
