// The finite equal-parameter based ring, in the positive C-prime convention.
// See MIT Chevie.jl KL.jl:1110–1215 and the normalization in docs/hecke-asymptotic.md.
import type { Word } from '../../coxeter/Coxeter.js';
import { integer } from '../../algebra/Rational.js';
import { standardBasisWord } from '../StandardBasis.js';
import type { KazhdanLusztigCells } from '../cells/KazhdanLusztigCells.js';
import { AsymptoticStructure } from './Structure.js';
import { AsymptoticHeckeElement } from './Element.js';
import type {
  AsymptoticHeckeOptions,
  AsymptoticTermInput,
  AsymptoticTerm,
  AsymptoticHeckeCell,
  AsymptoticScalar,
} from './Types.js';

/** Finite crystallographic J from existing C-prime products. Equal positive
 * weights are required within each irreducible component; independent component
 * scales give the same tensor-product based ring. No unequal conjecture is used. */
export class AsymptoticHeckeAlgebra {
  readonly cells: KazhdanLusztigCells;
  readonly words: readonly Word[];
  readonly zero: AsymptoticHeckeElement;
  readonly #indices: ReadonlyMap<string, number>;
  readonly #structure: AsymptoticStructure;
  #one: AsymptoticHeckeElement | undefined;
  /** Check the finite pair budget before requesting structure constants. */
  constructor(cells: KazhdanLusztigCells, options: AsymptoticHeckeOptions = {}) {
    if (options === null || typeof options !== 'object' || Array.isArray(options)) {
      throw new RangeError('Supply an asymptotic option record');
    }
    this.cells = cells;
    this.words = cells.words;
    this.#indices = new Map(this.words.map((w, i) => [w.join(','), i]));
    this.#structure = new AsymptoticStructure(cells, (w) => this.wordIndex(w), options);
    this.zero = new AsymptoticHeckeElement(this, []);
    Object.freeze(this);
  }
  /** Canonical index in cells.words. A word is a group element and is reduced first. */
  wordIndex(word: Word): number {
    const w = standardBasisWord(this.cells.basis.algebra.group, word),
      i = this.#indices.get(w.join(','));
    if (i === undefined) {
      throw new RangeError('A word is absent from the finite enumeration');
    }
    return i;
  }
  /** Exact max_{x,y} degree_v h_(x,y,w), rather than a cell-label estimate. */
  a(word: Word): number {
    const i = this.wordIndex(word);
    return this.#structure.state.a[i];
  }
  /** Coefficients of t_z, in words order. Conventional gamma_(x,y,z)
   * is this coefficient at z^-1. */
  structureConstants(left: Word, right: Word): readonly AsymptoticTerm[] {
    const x = this.wordIndex(left),
      y = this.wordIndex(right);
    return this.#structure.state.products[x * this.words.length + y];
  }
  /** Select one based element; t_identity is generally not the algebra unit. */
  basis(word: Word): AsymptoticHeckeElement {
    return this.element([{ word, coefficient: 1n }]);
  }
  /** Normalize sparse integral coordinates in this based ring. */
  element(terms: readonly AsymptoticTermInput[]): AsymptoticHeckeElement {
    return new AsymptoticHeckeElement(this, terms);
  }
  /** The full unit is the sum of distinguished involutions with positive signs. */
  get one(): AsymptoticHeckeElement {
    return (this.#one ??= this.element(
      this.#structure.state.distinguished.map((word) => ({ word, coefficient: 1n })),
    ));
  }
  /** Integer multiple of the full distinguished-involution unit. */
  scalar(coefficient: AsymptoticScalar): AsymptoticHeckeElement {
    const n = integer(coefficient);
    if (n === 0n) {
      return this.zero;
    }
    return this.one.scale(n);
  }
  /** A two-sided block with its central unit, without a new multiplication engine. */
  cell(word: Word): AsymptoticHeckeCell {
    const words = this.cells.cell('two-sided', word),
      a = this.a(words[0]);
    if (words.some((w) => this.a(w) !== a)) {
      throw new Error('The certified a-function must be constant on this cell');
    }
    const set = new Set(words.map((w) => this.wordIndex(w)));
    const unit = this.#structure.state.distinguished.filter((w) => set.has(this.wordIndex(w)));
    return Object.freeze({
      algebra: this,
      words,
      a,
      one: this.element(unit.map((word) => ({ word, coefficient: 1n }))),
    });
  }
}
