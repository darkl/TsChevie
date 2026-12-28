// The finite certified asymptotic ring, in the C-prime convention.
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

/** Finite crystallographic J from existing C-prime products. Each component
 * has equal positive weights or rank at most two. The unequal dihedral theorem
 * and equal-parameter theorem certify their tensor products; no conjecture is used. */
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
  /** Full unit: sum of n_d t_d, with signed distinguished coefficients n_d=±1. */
  get one(): AsymptoticHeckeElement {
    return (this.#one ??= this.element(this.#structure.state.distinguished));
  }
  /** Integer multiple of the full signed distinguished-involution unit. */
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
    const unit = this.#structure.state.distinguished.filter((t) => set.has(this.wordIndex(t.word)));
    return Object.freeze({
      algebra: this,
      words,
      a,
      one: this.element(unit),
    });
  }
}
