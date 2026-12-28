import { safeNumber } from '../../../algebra/Rational.js';

/** Counting by the largest allowed part gives the sizes of consecutive
 * blocks in the increasing lexicographic order used by integerPartitions.
 * Select a row without allocating p(n) labels, centralizers or class words. */
export function indexedPartitions(n: number): {
  readonly size: number;
  at(index: number): readonly number[];
} {
  const counts = Array.from({ length: n + 1 }, () => Array<bigint>(n + 1).fill(0n));
  counts[0].fill(1n);
  for (let m = 1; m <= n; m++) {
    for (let k = 1; k <= n; k++) {
      counts[m][k] = counts[m][k - 1];
      if (k <= m) {
        counts[m][k] += counts[m - k][k];
      }
    }
  }
  const size = safeNumber(counts[n][n]);
  function at(index: number): readonly number[] {
    let position = BigInt(index);
    let left = n;
    const shape: number[] = [];
    while (left > 0) {
      let part = 1;
      while (counts[left][part] <= position) {
        part++;
      }
      position -= counts[left][part - 1];
      shape.push(part);
      left -= part;
    }
    return shape;
  }
  return { size, at };
}
