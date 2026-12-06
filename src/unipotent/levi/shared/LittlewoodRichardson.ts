import { integerPartitions } from '../../classical/characters/SymmetricCharacters.js';

const cache = new Map<string, bigint>();

/**
 * Count Littlewood–Richardson tableaux of outer/left with content right.
 * Read each row right to left, top to bottom. Rows are weakly increasing,
 * columns strictly increasing, and every reading prefix is a lattice word.
 * Counts and accumulated Schur multiplicities use unrestricted integers.
 */
export function littlewoodRichardson(
  outer: readonly number[],
  left: readonly number[],
  right: readonly number[],
): bigint {
  const size = (p: readonly number[]): number => p.reduce((n, v) => n + v, 0);

  if (size(outer) !== size(left) + size(right)) {
    return 0n;
  }

  // Symmetry in the two factors lets the smaller partition supply the content,
  // reducing the number of cells visited without changing the coefficient.
  if (size(left) < size(right)) {
    [left, right] = [right, left];
  }

  if (left.length > outer.length || left.some((v, i) => v > outer[i])) {
    return 0n;
  }

  const key = `${outer}|${left}|${right}`;
  const previous = cache.get(key);

  if (previous !== undefined) {
    return previous;
  }

  const cells: { readonly row: number; readonly column: number }[] = [];
  const entries = outer.map((n) => Array<number>(n).fill(0));

  for (let r = 0; r < outer.length; r++) {
    for (let c = outer[r] - 1; c >= (left[r] ?? 0); c--) {
      cells.push({ row: r, column: c });
    }
  }

  const used = Array<number>(right.length).fill(0);
  const count = (position: number): bigint => {
    if (position === cells.length) {
      return 1n;
    }

    const { row, column } = cells[position];
    const above = entries[row - 1]?.[column] ?? 0;
    const neighbor = entries[row][column + 1];
    let result = 0n;

    for (let k = 0; k < right.length; k++) {
      const value = k + 1;

      if (
        used[k] === right[k] ||
        value <= above ||
        (neighbor !== undefined && neighbor !== 0 && value > neighbor)
      ) {
        continue;
      }

      if (k > 0 && used[k] + 1 > used[k - 1]) {
        continue;
      }

      used[k]++;
      entries[row][column] = value;
      result += count(position + 1);
      entries[row][column] = 0;
      used[k]--;
    }

    return result;
  };
  const result = count(0);
  cache.set(key, result);
  return result;
}

/** Multiply any ordered list of Schur functions, returning nonzero partition multiplicities. */
export function schurProduct(factors: readonly (readonly number[])[]): ReadonlyMap<string, bigint> {
  let terms = new Map<string, bigint>([['', 1n]]);
  let total = 0;

  for (const factor of factors) {
    total += factor.reduce((n, v) => n + v, 0);
    const next = new Map<string, bigint>();

    for (const outer of integerPartitions(total)) {
      let coefficient = 0n;

      for (const [key, value] of terms) {
        let inner: readonly number[] = [];

        if (key.length !== 0) {
          inner = key.split(',').map(Number);
        }

        coefficient += value * littlewoodRichardson(outer, inner, factor);
      }

      if (coefficient !== 0n) {
        next.set(outer.join(','), coefficient);
      }
    }

    terms = next;
  }

  return terms;
}
