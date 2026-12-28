// Bipartition ordering as in Combinat.jl 0.1.6, partition_tuples (MIT).
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Combinat.jl.txt.
import type { Bipartition } from '../../unipotent/classical/characters/ClassicalSymbols.js';

/** Counts of coloured partitions by total and largest allowed part.
 * Each colour contributes one geometric series for each part size. */
function partitionCounts(n: number, colours: 1 | 2): bigint[][] {
  const counts = Array.from({ length: n + 1 }, () => Array<bigint>(n + 1).fill(0n));
  counts[0].fill(1n);
  for (let k = 1; k <= n; k++) {
    for (let m = 1; m <= n; m++) {
      counts[m][k] = counts[m][k - 1];
    }
    for (let i = 0; i < colours; i++) {
      for (let m = k; m <= n; m++) {
        counts[m][k] += counts[m - k][k];
      }
    }
  }
  return counts;
}

/** Counting by the largest allowed part gives the sizes of consecutive
 * blocks in the increasing lexicographic order used by integerPartitions.
 * Select a row without allocating p(n) labels, centralizers or class words. */
export function indexedPartitions(n: number): {
  readonly size: bigint;
  at(index: bigint): readonly number[];
} {
  const counts = partitionCounts(n, 1);
  const size = counts[n][n];
  function at(index: bigint): readonly number[] {
    if (index < 0n || index >= size) {
      throw new RangeError('Partition index outside the type A character axis');
    }
    let position = index;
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

/** The largest part varies slowest. At fixed multiplicity the smaller
 * parts are selected first, then the number of copies of this size in
 * the second diagram. This gives the native partition_tuples order. */
export function indexedBipartitions(n: number): {
  readonly size: bigint;
  at(index: bigint): Bipartition;
} {
  const counts = partitionCounts(n, 2);
  const size = counts[n][n];
  function at(index: bigint): Bipartition {
    if (index < 0n || index >= size) {
      throw new RangeError('Bipartition index outside the type B character axis');
    }
    const pair: [number[], number[]] = [[], []];
    let left = n;
    while (left > 0) {
      let k = 1;
      while (counts[left][k] <= index) {
        k++;
      }
      index -= counts[left][k - 1];
      for (let copies = 1; copies * k <= left; copies++) {
        const choices = BigInt(copies + 1);
        const block = choices * counts[left - copies * k][k - 1];
        if (index >= block) {
          index -= block;
          continue;
        }
        const second = Number(index % choices);
        for (let j = 0; j < copies; j++) {
          pair[Number(j < second)].push(k);
        }
        index /= choices;
        left -= copies * k;
        break;
      }
    }
    return pair;
  }
  return { size, at };
}
