// Bipartition ordering as in Combinat.jl 0.1.6, partition_tuples (MIT).
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Combinat.jl.txt.
import type {
  Bipartition,
  EvenSignedParameter,
} from '../../unipotent/classical/characters/ClassicalSymbols.js';

/** A native combinatorial axis with exact positions and on-demand labels. */
export interface IndexedAxis<T> {
  readonly size: bigint;
  at(index: bigint): T;
}
type CountTable = readonly (readonly bigint[])[];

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
export function indexedPartitions(n: number): IndexedAxis<readonly number[]> {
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

/** Unrank the B axis or its even subgroup in partition_tuples order.
 * Higher parts vary fastest. For a lower pair there are 'free' admissible
 * completions already strictly ordered, plus 'tied' completions where the
 * comparison is undecided. A final tie contributes both split characters. */
function signedAxis(
  n: number,
  even: boolean,
  counts: CountTable = partitionCounts(n, 2),
  singles?: CountTable,
): IndexedAxis<EvenSignedParameter> {
  if (even && singles === undefined) {
    singles = partitionCounts(Math.floor(n / 2), 1);
  }

  function sizeOf(total: number, k: number, free: bigint, tied: bigint): bigint {
    const all = counts[total][k];
    if (tied === 0n) {
      return free * all;
    }
    let equal = 0n;
    if (total % 2 === 0 && singles !== undefined) {
      equal = singles[total / 2][Math.min(k, total / 2)];
    }
    return free * all + tied * ((all + 3n * equal) / 2n);
  }
  const free = BigInt(!even);
  const tied = BigInt(even);
  const size = sizeOf(n, n, free, tied);

  function at(index: bigint): EvenSignedParameter {
    if (index < 0n || index >= size) {
      throw new RangeError('Index outside the signed character axis');
    }
    const pair: [number[], number[]] = [[], []];
    function select(total: number, free: bigint, tied: bigint): number {
      if (total === 0) {
        return 0;
      }
      let k = 1;
      while (sizeOf(total, k, free, tied) <= index) {
        k++;
      }
      index -= sizeOf(total, k - 1, free, tied);
      for (let copies = 1; copies * k <= total; copies++) {
        const rest = total - copies * k;
        const nextFree = free * BigInt(copies + 1) + tied * BigInt(Math.ceil(copies / 2));
        const nextTied = BigInt(copies % 2 === 0) * tied;
        const block = sizeOf(rest, k - 1, nextFree, nextTied);
        if (index >= block) {
          index -= block;
          continue;
        }
        const lower = select(rest, nextFree, nextTied);
        for (let second = 0; second <= copies; second++) {
          let cmp = copies - 2 * second;
          if (cmp === 0) {
            cmp = lower;
          }
          const width = free + tied * BigInt(Number(cmp <= 0) + Number(cmp === 0));
          if (index >= width) {
            index -= width;
            continue;
          }
          pair[0].unshift(...Array<number>(copies - second).fill(k));
          pair[1].unshift(...Array<number>(second).fill(k));
          return cmp;
        }
      }
      throw new Error('Inconsistent signed partition counts');
    }
    const comparison = select(n, free, tied);
    if (even && comparison === 0) {
      if (index === 0n) {
        return { partitions: pair, degeneracy: 0 };
      }
      return { partitions: pair, degeneracy: 1 };
    }
    return { partitions: pair };
  }
  return { size, at };
}

/** Ordered B/C pairs, with the largest size's colour count varying fastest. */
export function indexedBipartitions(n: number): IndexedAxis<Bipartition> {
  const rows = signedAxis(n, false);
  return { size: rows.size, at: (index: bigint): Bipartition => rows.at(index).partitions };
}

/** Native D order, using the smaller component first, then + before − on equal pairs. */
export function indexedEvenSigned(n: number): IndexedAxis<EvenSignedParameter> {
  return signedAxis(n, true);
}

/** Native D conjugacy axis. Even negative-cycle count is imposed by a
 * two-state count. An all-positive even partition contributes a second label. */
function evenSignedClasses(
  n: number,
  counts: CountTable,
  singles: CountTable,
  odd: boolean = false,
): IndexedAxis<EvenSignedParameter> {
  function block(total: number, k: number, even: bigint, odd: bigint, split: bigint): bigint {
    const all = counts[total][k];
    let equal = 0n,
      positiveEven = 0n;
    if (total % 2 === 0) {
      equal = singles[total / 2][Math.min(k, total / 2)];
      positiveEven = singles[total / 2][Math.min(Math.floor(k / 2), total / 2)];
    }
    return even * ((all + equal) / 2n) + odd * ((all - equal) / 2n) + split * positiveEven;
  }
  const evenWeight = BigInt(!odd),
    oddWeight = BigInt(odd),
    splitWeight = BigInt(!odd);
  const size = block(n, n, evenWeight, oddWeight, splitWeight);
  function at(index: bigint): EvenSignedParameter {
    if (index < 0n || index >= size) {
      throw new RangeError('Index outside the even signed class axis');
    }
    const pair: [number[], number[]] = [[], []];
    function select(
      total: number,
      even: bigint,
      odd: bigint,
      split: bigint,
    ): readonly [number, boolean] {
      if (total === 0) {
        return [0, true];
      }
      let k = 1;
      while (block(total, k, even, odd, split) <= index) {
        k++;
      }
      index -= block(total, k - 1, even, odd, split);
      for (let copies = 1; copies * k <= total; copies++) {
        const rest = total - copies * k,
          e = BigInt(Math.floor(copies / 2) + 1),
          o = BigInt(Math.ceil(copies / 2));
        const nextEven = even * e + odd * o,
          nextOdd = even * o + odd * e,
          nextSplit = split * BigInt(k % 2 === 0);
        const width = block(rest, k - 1, nextEven, nextOdd, nextSplit);
        if (index >= width) {
          index -= width;
          continue;
        }
        const [parity, eligible] = select(rest, nextEven, nextOdd, nextSplit);
        for (let second = 0; second <= copies; second++) {
          const p = (parity + second) % 2;
          let count = even;
          if (p !== 0) {
            count = odd;
          }
          const special = eligible && second === 0 && k % 2 === 0;
          if (special) {
            count += split;
          }
          if (index >= count) {
            index -= count;
            continue;
          }
          pair[0].unshift(...Array<number>(copies - second).fill(k));
          pair[1].unshift(...Array<number>(second).fill(k));
          return [p, special];
        }
      }
      throw new Error('Inconsistent even signed class count');
    }
    const [, split] = select(n, evenWeight, oddWeight, splitWeight);
    if (split) {
      if (index === 0n) {
        return { partitions: pair, degeneracy: 0 };
      }
      return { partitions: pair, degeneracy: 1 };
    }
    return { partitions: pair };
  }
  return { size, at };
}

/** Select the native D class axis independently of its character axis. */
export function indexedEvenSignedClasses(n: number): IndexedAxis<EvenSignedParameter> {
  return evenSignedClasses(n, partitionCounts(n, 2), partitionCounts(Math.floor(n / 2), 1));
}

/** Share the two counting tables needed by both D axes. Each lookup owns
 * its cursor and output; no global count cache or full catalog is retained. */
export function indexedEvenSignedAxes(n: number): {
  readonly characters: IndexedAxis<EvenSignedParameter>;
  readonly classes: IndexedAxis<EvenSignedParameter>;
} {
  const counts = partitionCounts(n, 2),
    singles = partitionCounts(Math.floor(n / 2), 1);
  return {
    characters: signedAxis(n, true, counts, singles),
    classes: evenSignedClasses(n, counts, singles),
  };
}

/** Native nontrivial D coset classes: B bipartitions with odd negative-cycle count. */
export function indexedOddSignedClasses(n: number): IndexedAxis<Bipartition> {
  const axis = evenSignedClasses(
    n,
    partitionCounts(n, 2),
    partitionCounts(Math.floor(n / 2), 1),
    true,
  );
  return { size: axis.size, at: (i: bigint) => axis.at(i).partitions };
}
