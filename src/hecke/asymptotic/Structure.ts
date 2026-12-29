// C-prime leading coefficients and signed units on certified P1-P15 domains.
// Lusztig, math/0208154v2, 14.1 and 18.3; Geck, 0711.2522, Propositions 5.1-5.2.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { KazhdanLusztigCells } from '../cells/KazhdanLusztigCells.js';
import { resourceBound } from '../../coxeter/Computation.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { AsymptoticTerm, AsymptoticHeckeOptions } from './Types.js';
import { laurentBounds, hasAsymptoticDomain, requireAsymptoticDomain } from './Coefficients.js';

interface State {
  readonly a: readonly number[];
  readonly blocks: readonly number[];
  readonly distinguished: readonly AsymptoticTerm[];
  /** The same frozen d labels a left cell and its inverse right cell. */
  readonly left: readonly AsymptoticTerm[];
  readonly right: readonly AsymptoticTerm[];
}
interface ProductBudget {
  readonly maximum: bigint;
  used: bigint;
}
interface Restriction {
  readonly structure: AsymptoticStructure;
  /** Restrict a supported parent word and return its local position. */
  index(word: Word): number;
  /** Embed a local word and return its canonical parent label. */
  embed(word: Word): Word;
}
/** Keep self-construction outside the private-field class to avoid a top-level
 * compiler alias that would retain this module in unrelated named-import bundles. */
function restrictedStructure(
  cells: KazhdanLusztigCells,
  budget: ProductBudget,
): AsymptoticStructure {
  return new AsymptoticStructure(cells, {}, budget);
}
/** P1/P4/P13 give a=min Delta on each left cell and its unique signed unit.
 * P8 discards incompatible pairs and isolates signed projections. P12 permits
 * smaller certified parabolics before global cells have been requested. */
export class AsymptoticStructure {
  readonly #cells: KazhdanLusztigCells;
  readonly #budget: ProductBudget;
  readonly #products = new Map<string, readonly AsymptoticTerm[]>();
  readonly #parabolics = new Map<string, Restriction | false>();
  readonly #zero: readonly AsymptoticTerm[] = Object.freeze([]);
  #state: State | undefined;
  constructor(cells: KazhdanLusztigCells, options: AsymptoticHeckeOptions, budget?: ProductBudget) {
    requireAsymptoticDomain(cells.basis, 'Asymptotic multiplication');
    this.#budget = budget ?? { maximum: resourceBound(options.maximumProducts, 10000n), used: 0n };
    this.#cells = cells;
  }
  #restriction(input: readonly Word[]): Restriction | undefined {
    const support = [...new Set(input.flat())].sort((a, b) => a - b);
    if (support.length === this.#cells.basis.weights.length) {
      return undefined;
    }
    const key = support.join(','),
      previous = this.#parabolics.get(key);
    if (previous !== undefined) {
      if (previous === false) {
        return undefined;
      }
      return previous;
    }
    const local = this.#cells.parabolic(support);
    if (!hasAsymptoticDomain(local.cells.basis)) {
      this.#parabolics.set(key, false);
      return undefined;
    }
    const parent = this.#cells;
    const inverse = new Map(local.generators.map((s, i) => [s, i]));
    const result: Restriction = {
      structure: restrictedStructure(local.cells, this.#budget),
      index(word: Word): number {
        return local.cells.wordIndex(word.map((s) => inverse.get(s) ?? -1));
      },
      embed(word: Word): Word {
        return parent.words[parent.wordIndex(word.map((s) => local.generators[s]))];
      },
    };
    this.#parabolics.set(key, result);
    return result;
  }
  a(index: number): number {
    if (this.#state !== undefined) {
      return this.#state.a[index];
    }
    const word = this.#cells.words[index],
      local = this.#restriction([word]);
    if (local !== undefined) {
      return local.structure.a(local.index(word));
    }
    return this.state.a[index];
  }
  product(x: number, y: number): readonly AsymptoticTerm[] {
    const key = x + ':' + y,
      previous = this.#products.get(key);
    if (previous !== undefined) {
      return previous;
    }
    const { words } = this.#cells;
    let local: Restriction | undefined;
    if (this.#state === undefined) {
      local = this.#restriction([words[x], words[y]]);
    }
    if (local !== undefined) {
      const before = this.#budget.used;
      const result = local.structure.product(local.index(words[x]), local.index(words[y]));
      if (result.length === 0) {
        // Preserve a charged zero when later requests use the global state.
        if (this.#budget.used !== before) {
          this.#products.set(key, this.#zero);
        }
        return this.#zero;
      }
      const transported = Object.freeze(
        result.map((t) =>
          Object.freeze({
            word: local.embed(t.word),
            coefficient: t.coefficient,
          }),
        ),
      );
      this.#products.set(key, transported);
      return transported;
    }
    const state = this.state;
    // P8: gamma(x,y,z^-1) requires x ~L y^-1, even inside a single block.
    if (state.left[x] !== state.right[y]) {
      return this.#zero;
    }
    if (this.#budget.used >= this.#budget.maximum) {
      throw new RangeError('Asymptotic multiplication exceeds maximumProducts');
    }
    const result = Object.freeze(this.#evaluate(x, y, state));
    this.#budget.used += 1n;
    this.#products.set(key, result);
    return result;
  }
  #evaluate(x: number, y: number, state: State): AsymptoticTerm[] {
    const { words, basis } = this.#cells;
    const d = state.left[x];
    // Only d survives in t_x * 1 or 1 * t_y, and n_d is its own inverse.
    if (words[x] === d.word) {
      return [Object.freeze({ word: words[y], coefficient: d.coefficient })];
    }
    if (words[y] === d.word) {
      return [Object.freeze({ word: words[x], coefficient: d.coefficient })];
    }
    // P8 forces every leading output into the left cell of y. Projection
    // keeps the full h-coefficients there before taking their leading terms.
    const terms = this.#cells.leftCellPrimeAction(words[x], words[y]);
    return terms
      .flatMap((t): AsymptoticTerm[] => {
        const index = this.#cells.wordIndex(t.word),
          bound = laurentBounds(t.coefficient, basis.variable);
        if (bound.degree > state.a[index]) {
          throw new Error('C-prime degree exceeds the certified cell minimum');
        }
        const coefficient = t.coefficient
          .coefficient([[basis.variable, state.a[index]]])
          .toBigInt();
        if (coefficient === 0n) {
          return [];
        }
        if (state.left[index] !== state.left[y] || state.right[index] !== state.right[x]) {
          throw new Error('Leading product violates certified P8');
        }
        return [Object.freeze({ word: words[index], coefficient })];
      })
      .sort((a, b) => this.#cells.wordIndex(a.word) - this.#cells.wordIndex(b.word));
  }
  get state(): State {
    if (this.#state !== undefined) {
      return this.#state;
    }
    const { words, basis } = this.#cells;
    const a = Array<number>(words.length).fill(0),
      left = Array<AsymptoticTerm>(words.length),
      right = Array<AsymptoticTerm>(words.length),
      distinguished: AsymptoticTerm[] = [];
    for (const part of this.#cells.leftCells) {
      let minimum = Infinity,
        candidates: AsymptoticTerm[] = [];
      for (const word of part) {
        const identity = basis.normalizedCoefficient([], word);
        if (identity.isZero) {
          continue;
        } // Delta=+infinity by definition.
        const bound = laurentBounds(identity, basis.variable),
          delta = 0 - bound.degree;
        if (delta < minimum) {
          minimum = delta;
          candidates = [];
        }
        if (delta === minimum) {
          candidates.push({ word, coefficient: bound.leading.toBigInt() });
        }
      }
      if (!Number.isSafeInteger(minimum) || minimum < 0 || candidates.length !== 1) {
        throw new Error(
          'The certified left cell requires a unique finite nonnegative Delta minimum',
        );
      }
      const d = candidates[0];
      if (
        this.#cells.wordIndex([...d.word].reverse()) !== this.#cells.wordIndex(d.word) ||
        (d.coefficient !== 1n && d.coefficient !== -1n)
      ) {
        throw new Error('Invalid signed distinguished involution in the certified domain');
      }
      distinguished.push(Object.freeze(d));
      for (const w of part) {
        const index = this.#cells.wordIndex(w);
        a[index] = minimum;
        left[index] = d;
      }
      for (const w of this.#cells.cell('right', d.word)) {
        right[this.#cells.wordIndex(w)] = d;
      }
    }
    const blocks = Array<number>(words.length).fill(0);
    for (const [i, part] of this.#cells.twoSidedCells.entries()) {
      const value = a[this.#cells.wordIndex(part[0])];
      for (const w of part) {
        const index = this.#cells.wordIndex(w);
        if (a[index] !== value) {
          throw new Error('Certified a must be constant on each two-sided cell');
        }
        blocks[index] = i;
      }
    }
    this.#state = Object.freeze({
      a: Object.freeze(a),
      left: Object.freeze(left),
      right: Object.freeze(right),
      blocks: Object.freeze(blocks),
      distinguished: Object.freeze(
        distinguished.sort((x, y) => this.#cells.wordIndex(x.word) - this.#cells.wordIndex(y.word)),
      ),
    });
    return this.#state;
  }
}
