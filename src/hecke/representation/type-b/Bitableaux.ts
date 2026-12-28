import { safeNumber } from '../../../algebra/Rational.js';
import type { Bipartition } from '../../../unipotent/classical/characters/ClassicalSymbols.js';
import { factorIndices } from '../../characters/products/TableIndex.js';
import { TableauBasis, type RowWord } from '../type-a/Tableaux.js';

/** Standard tableaux in component order, filled jointly with 1 through n. */
export type StandardBitableau = readonly [readonly RowWord[], readonly RowWord[]];

/** A binary word giving the component of each entry and the ranks of the
 * standardizations. The second tableau varies fastest. */
export interface BitableauPosition {
  readonly colours: RowWord;
  readonly first: number;
  readonly second: number;
}

/** Number of possible suffixes after fixing a prefix with i zeros and
 * j ones still to place. Every count is at most the total shuffle count. */
function suffixCounts(left: number, right: number): readonly RowWord[] {
  const counts = Array.from({ length: left + 1 }, () => Array<number>(right + 1).fill(1));
  for (let i = 1; i <= left; i++) {
    for (let j = 1; j <= right; j++) {
      const sum = counts[i - 1][j] + counts[i][j - 1];
      if (!Number.isSafeInteger(sum)) {
        throw new RangeError('Bitableau dimension exceeds JavaScript safe precision');
      }
      counts[i][j] = sum;
    }
  }
  return counts;
}

/** Index shuffles of two standard tableau bases without listing their elements. */
export class BitableauBasis {
  readonly shape: Bipartition;
  readonly first: TableauBasis;
  readonly second: TableauBasis;
  readonly rank: number;
  readonly leftSize: number;
  readonly dimension: number;
  readonly #counts: readonly RowWord[];
  readonly #sizes: RowWord;

  constructor(pair: Bipartition, rank: number) {
    if (
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      !Array.isArray(pair[0]) ||
      !Array.isArray(pair[1])
    ) {
      throw new RangeError('Expected an ordered bipartition');
    }
    const sum = (parts: RowWord): number => parts.reduce((x, y) => x + y, 0);
    const left = sum(pair[0]),
      right = sum(pair[1]);
    if (left + right !== rank || !Number.isSafeInteger(left) || left < 0 || left > rank) {
      throw new RangeError('Expected a bipartition of the rank');
    }
    this.rank = rank;
    this.leftSize = left;
    this.first = new TableauBasis(pair[0], left);
    this.second = new TableauBasis(pair[1], right);
    this.shape = Object.freeze([this.first.shape, this.second.shape]);
    this.#counts = suffixCounts(left, right);
    this.#sizes = [this.#counts[left][right], this.first.dimension, this.second.dimension];
    this.dimension = safeNumber(this.#sizes.reduce((n, d) => n * BigInt(d), 1n));
  }

  /** Decode a zero-based column into its shuffle and the two local columns. */
  position(index: number): BitableauPosition {
    if (!Number.isSafeInteger(index) || index < 0 || index >= this.dimension) {
      throw new RangeError('Bitableau index outside the representation');
    }
    const [shuffle, first, second] = factorIndices(BigInt(index), this.#sizes);
    let i = this.leftSize,
      j = this.rank - this.leftSize;
    let skip = shuffle;
    const colours: number[] = [];
    while (i + j > 0) {
      if (i > 0 && skip < this.#counts[i - 1][j]) {
        colours.push(0);
        i--;
      } else {
        if (i > 0) {
          skip -= this.#counts[i - 1][j];
        }
        colours.push(1);
        j--;
      }
    }
    return { colours, first, second };
  }

  /** Encode a valid internal shuffle, stepping past each skipped zero prefix. */
  index(colours: RowWord, first: number, second: number): number {
    let i = this.leftSize,
      j = this.rank - this.leftSize;
    let shuffle = 0;
    for (const colour of colours) {
      if (colour === 0) {
        i--;
      } else {
        if (i > 0) {
          shuffle += this.#counts[i - 1][j];
        }
        j--;
      }
    }
    return (shuffle * this.first.dimension + first) * this.second.dimension + second;
  }

  /** Restore the actual entries of each tableau in the two component shapes. */
  bitableau(index: number): StandardBitableau {
    const { colours, first, second } = this.position(index);
    const entries: [number[], number[]] = [[], []];
    for (const [i, c] of colours.entries()) {
      entries[c].push(i + 1);
    }
    function fill(rows: readonly RowWord[], labels: RowWord): readonly RowWord[] {
      return Object.freeze(rows.map((row) => Object.freeze(row.map((x) => labels[x - 1]))));
    }
    return Object.freeze([
      fill(this.first.tableau(first), entries[0]),
      fill(this.second.tableau(second), entries[1]),
    ]);
  }
}
