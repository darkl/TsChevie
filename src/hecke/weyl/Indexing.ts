import {
  comparePartitions,
  type Bipartition,
  type EvenSignedParameter,
} from '../../unipotent/classical/characters/ClassicalSymbols.js';
import type { IndexedAxis as Axis } from '../characters/ClassicalAxes.js';

function partition(p: readonly number[]): void {
  if (p.some((v, i) => !Number.isSafeInteger(v) || v <= 0 || (i > 0 && p[i - 1] < v))) {
    throw new RangeError('Expected a decreasing partition');
  }
}

/** Binary search in an indexed native axis, retaining exact positions. */
function locate<T>(axis: Axis<T>, compare: (p: T) => number): bigint {
  let lo = 0n,
    hi = axis.size;
  while (lo < hi) {
    const mid = (lo + hi) / 2n,
      c = compare(axis.at(mid));
    if (c < 0) {
      lo = mid + 1n;
    } else {
      hi = mid;
    }
  }
  if (lo === axis.size || compare(axis.at(lo)) !== 0) {
    throw new RangeError('Parameter is outside the native axis');
  }
  return lo;
}

export function locatePartition(axis: Axis<readonly number[]>, p: readonly number[]): bigint {
  partition(p);
  return locate(axis, (x) => comparePartitions(x, p));
}

function signed(row: Bipartition | EvenSignedParameter): EvenSignedParameter {
  if ('partitions' in row) {
    return row;
  }
  return { partitions: row };
}

/** Native tuple order first compares the merged partition, then second-colour
 * multiplicities from the smallest size upwards. Split indices vary last. */
export function locateSigned(
  axis: Axis<Bipartition | EvenSignedParameter>,
  p: Bipartition,
  degeneracy?: 0 | 1,
): bigint {
  partition(p[0]);
  partition(p[1]);
  const target = [...p[0], ...p[1]].sort((a, b) => b - a);
  const sizes = [...new Set(target)].sort((a, b) => a - b);
  return locate(axis, (row) => {
    const x = signed(row),
      merged = [...x.partitions[0], ...x.partitions[1]].sort((a, b) => b - a);
    const first = comparePartitions(merged, target);
    if (first !== 0) {
      return first;
    }
    for (const k of sizes) {
      const c = x.partitions[1].filter((v) => v === k).length - p[1].filter((v) => v === k).length;
      if (c !== 0) {
        return c;
      }
    }
    return (x.degeneracy ?? -1) - (degeneracy ?? -1);
  });
}
