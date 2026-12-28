// Standard tableaux in the Murphy model of MIT Chevie.jl src/Murphy.jl.
// Andrew Mathas (C) 1998. Copyright (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt.
import { safeNumber } from '../../../algebra/Rational.js';
import { factorial } from '../../../unipotent/classical/characters/SymmetricCharacters.js';
import { typeAHookLengths } from '../../../unipotent/type-a/TypeADegrees.js';

/** The letter in position i is the row containing the entry i+1. */
export type RowWord = readonly number[];

/** Enumerate removable corners from bottom to top, giving the row-filled
 * tableau first. Each corner accounts for all tableaux of its smaller shape. */
function* corners(shape: RowWord): Generator<[number, RowWord], void, undefined> {
  for (let r = shape.length - 1; r >= 0; r--) {
    if (shape[r] > (shape[r + 1] ?? 0)) {
      const smaller = shape.slice();
      smaller[r]--;
      if (smaller[r] === 0) {
        smaller.pop();
      }
      yield [r, smaller];
    }
  }
}

/** Index standard tableaux without allocating an array proportional to the degree. */
export class TableauBasis {
  readonly shape: RowWord;
  readonly first: RowWord;
  readonly dimension: number;
  readonly #counts = new Map<string, number>();
  readonly #words = new Map<number, RowWord>();
  readonly #indices = new Map<string, number>();

  constructor(shape: RowWord, size: number) {
    const parts = Array.from(shape);
    if (
      parts.some((n, i) => !Number.isSafeInteger(n) || n < 1 || (i > 0 && parts[i - 1] < n)) ||
      parts.reduce((a, b) => a + b, 0) !== size
    ) {
      throw new RangeError('Expected a decreasing partition of size ' + size);
    }
    this.shape = Object.freeze(parts);
    this.first = Object.freeze(parts.flatMap((n, r) => Array<number>(n).fill(r)));
    this.dimension = this.#count(this.shape);
    this.#remember(0, this.first);
  }

  #count(shape: RowWord): number {
    const key = shape.join(',');
    const known = this.#counts.get(key);
    if (known !== undefined) {
      return known;
    }
    let divisor = 1n;
    for (const h of typeAHookLengths(shape)) {
      divisor *= BigInt(h);
    }
    const count = safeNumber(factorial(shape.reduce((a, b) => a + b, 0)) / divisor);
    this.#counts.set(key, count);
    return count;
  }

  #remember(i: number, word: RowWord): void {
    this.#words.set(i, word);
    this.#indices.set(word.join(','), i);
  }

  /** Recover an indexed word by successive corner removals. */
  word(index: number): RowWord {
    if (!Number.isSafeInteger(index) || index < 0 || index >= this.dimension) {
      throw new RangeError('Tableau index outside the Specht module');
    }
    const known = this.#words.get(index);
    if (known !== undefined) {
      return known;
    }
    let rank = index;
    let shape = this.shape;
    const word = Array<number>(this.first.length);
    for (let j = word.length - 1; j >= 0; j--) {
      for (const [r, smaller] of corners(shape)) {
        const count = this.#count(smaller);
        if (rank < count) {
          word[j] = r;
          shape = smaller;
          break;
        }
        rank -= count;
      }
    }
    this.#remember(index, Object.freeze(word));
    return word;
  }

  /** Inverse to word on standard tableaux, including newly reached shuffles. */
  index(word: RowWord): number {
    const known = this.#indices.get(word.join(','));
    if (known !== undefined) {
      return known;
    }
    let shape = this.shape;
    let index = 0;
    for (let j = word.length - 1; j >= 0; j--) {
      let found = false;
      for (const [r, smaller] of corners(shape)) {
        if (r === word[j]) {
          shape = smaller;
          found = true;
          break;
        }
        index += this.#count(smaller);
      }
      if (!found) {
        throw new Error('The straightening rule produced a nonstandard tableau');
      }
    }
    this.#remember(index, Object.freeze(word.slice()));
    return index;
  }

  /** Immutable rows, using the ordinary one-based entries 1 through n. */
  tableau(index: number): readonly RowWord[] {
    const rows = this.shape.map((): number[] => []);
    for (const [j, r] of this.word(index).entries()) {
      rows[r].push(j + 1);
    }
    return Object.freeze(rows.map((row) => Object.freeze(row)));
  }
}
