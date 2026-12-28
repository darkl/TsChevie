// Native preferred filter of MIT Chevie.jl tbl/weyl2d.jl :IsPreferred,
// in Combinat.jl partition_tuples order. Copyright (c) 2025 Jean Michel
// and contributors. See LICENSES/Chevie.jl.txt and LICENSES/Combinat.jl.txt.
import type { Bipartition } from '../../../unipotent/classical/characters/ClassicalSymbols.js';
import {
  indexedBipartitions,
  indexedPartitions,
  type IndexedAxis,
} from '../../characters/ClassicalAxes.js';

interface State {
  readonly difference: number;
  readonly comparison: number;
}
interface Weight extends State {
  readonly multiplicity: bigint;
}
type Weights = readonly Weight[];

function preferred(state: State): boolean {
  return state.difference > 0 || (state.difference === 0 && state.comparison > 0);
}
function combine(high: State, low: State): State {
  let comparison = high.comparison;
  if (low.comparison !== 0) {
    comparison = low.comparison;
  }
  return { difference: high.difference + low.difference, comparison };
}
function colour(copies: number, second: number): State {
  const difference = copies - 2 * second;
  return { difference, comparison: -Math.sign(difference) };
}
function extend(weights: Weights, copies: number): Weights {
  const states = new Map<string, Weight>();
  for (const high of weights) {
    for (let second = 0; second <= copies; second++) {
      const state = combine(high, colour(copies, second)),
        key = state.difference + ',' + state.comparison;
      states.set(key, {
        ...state,
        multiplicity: high.multiplicity + (states.get(key)?.multiplicity ?? 0n),
      });
    }
  }
  return [...states.values()];
}

/** Unrank the preferred ordered B bipartitions without scanning their catalog.
 * Defect-zero beta comparison first compares lengths, then increasing parts.
 * Equal lengths use the first unequal small-part multiplicity, with its sign
 * reversed. A length-difference state and this comparison suffice to count
 * completions. Opposite nonzero differences are complementary under row swap. */
export function indexedPreferredD(n: number): IndexedAxis<Bipartition> {
  const allAxis = indexedBipartitions(n);
  let equal = 0n;
  if (n % 2 === 0) {
    equal = indexedPartitions(n / 2).size;
  }
  const size = (allAxis.size - equal) / 2n,
    counts = new Map<string, bigint>(),
    partitions = new Map<string, bigint>();
  function all(total: number, k: number, colours: 1 | 2): bigint {
    if (total === 0) {
      return 1n;
    }
    k = Math.min(k, total);
    if (k === 0) {
      return 0n;
    }
    const key = total + ',' + k + ',' + colours,
      previous = partitions.get(key);
    if (previous !== undefined) {
      return previous;
    }
    let sum = 0n;
    for (let copies = 0; copies * k <= total; copies++) {
      let factor = 1n;
      if (colours === 2) {
        factor = BigInt(copies + 1);
      }
      sum += factor * all(total - copies * k, k - 1, colours);
    }
    partitions.set(key, sum);
    return sum;
  }
  function count(total: number, k: number, difference: number, comparison: number): bigint {
    if (total === 0) {
      return BigInt(preferred({ difference, comparison }));
    }
    k = Math.min(k, total);
    if (k === 0) {
      return 0n;
    }
    const mass = all(total, k, 2);
    if (difference > total) {
      return mass;
    }
    if (difference < -total) {
      return 0n;
    }
    if (difference === 0) {
      let tied = 0n;
      if (total % 2 === 0) {
        tied = all(total / 2, k, 1);
      }
      if (comparison > 0) {
        return (mass + tied) / 2n;
      }
      return (mass - tied) / 2n;
    }
    if (difference > 0) {
      return mass - count(total, k, -difference, 0);
    }
    const key = total + ',' + k + ',' + difference,
      previous = counts.get(key);
    if (previous !== undefined) {
      return previous;
    }
    let sum = 0n;
    for (let copies = 0; copies * k <= total; copies++) {
      for (let second = 0; second <= copies; second++) {
        const state = colour(copies, second);
        sum += count(total - copies * k, k - 1, difference + state.difference, state.comparison);
      }
    }
    counts.set(key, sum);
    return sum;
  }
  function block(total: number, k: number, weights: Weights): bigint {
    return weights.reduce(
      (sum, w) => sum + w.multiplicity * count(total, k, w.difference, w.comparison),
      0n,
    );
  }
  function at(index: bigint): Bipartition {
    if (index < 0n || index >= size) {
      throw new RangeError('Index outside the preferred D coset character axis');
    }
    const pair: [number[], number[]] = [[], []];
    function select(total: number, weights: Weights): State {
      if (total === 0) {
        return { difference: 0, comparison: 0 };
      }
      let k = 1;
      while (block(total, k, weights) <= index) {
        k++;
      }
      index -= block(total, k - 1, weights);
      for (let copies = 1; copies * k <= total; copies++) {
        const rest = total - copies * k,
          next = extend(weights, copies),
          width = block(rest, k - 1, next);
        if (index >= width) {
          index -= width;
          continue;
        }
        const lower = select(rest, next);
        for (let second = 0; second <= copies; second++) {
          const state = combine(colour(copies, second), lower);
          const width = weights.reduce(
            (sum, w) => sum + w.multiplicity * BigInt(preferred(combine(w, state))),
            0n,
          );
          if (index >= width) {
            index -= width;
            continue;
          }
          pair[0].unshift(...Array<number>(copies - second).fill(k));
          pair[1].unshift(...Array<number>(second).fill(k));
          return state;
        }
      }
      throw new Error('Inconsistent preferred D coset counts');
    }
    select(n, [{ difference: 0, comparison: 0, multiplicity: 1n }]);
    return Object.freeze([Object.freeze(pair[0]), Object.freeze(pair[1])]);
  }
  return { size, at };
}
