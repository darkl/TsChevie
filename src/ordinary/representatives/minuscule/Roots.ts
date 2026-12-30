import type { Field } from '../Field.js';
import { identity } from '../Matrix.js';
import type { Module } from './Module.js';

interface Edge {
  readonly high: number;
  readonly low: number;
  readonly sign: number;
}
export interface Factor {
  readonly root: number;
  readonly parameter: number;
}
const cache = new WeakMap<Module, readonly Edge[][]>();

/** Transport simple root arrows along the first path through the
 * positive roots. The signs come from the two weight-string ends,
 * with n_i sending the lower weight to minus the upper. */
export function arrows(m: Module) {
  const known = cache.get(m);
  if (known !== undefined) {
    return known;
  }
  const { N, generators } = m.datum;
  const permutations = m.pairs.map((edges) => {
    const p = m.weights.map((_, j) => j);
    for (const { high, low } of edges) {
      p[low] = high;
      p[high] = low;
    }
    return p;
  });
  const paths = m.pairs.map((edges) => edges.map((e) => ({ ...e, sign: 1 })));
  const queue = m.pairs.map((_, i) => i);
  for (const r of queue) {
    for (const [i, s] of generators.entries()) {
      const t = s[r];
      if (t >= N || paths[t] !== undefined) {
        continue;
      }
      const p = permutations[i];
      function sign(j: number) {
        return 1 - 2 * Number(m.weights[j][i] < 0);
      }
      paths[t] = paths[r].map(({ high, low, sign: c }) => ({
        high: p[high],
        low: p[low],
        sign: c * sign(high) * sign(low),
      }));
      queue.push(t);
    }
  }
  if (queue.length !== N) {
    throw new Error('Incomplete minuscule root chart');
  }
  cache.set(m, paths);
  return paths;
}

/** In-place multiplication by root elements. Every string has
 * length at most two, so each source row/column stays unchanged. */
export function action(m: Module, b: Field) {
  const edges = arrows(m);
  function left(a: number[][], root: number, u: number) {
    const minus = b.neg(u);
    for (const { high, low, sign } of edges[root]) {
      const t = [minus, u][Number(sign === 1)];
      for (const [j, v] of a[low].entries()) {
        if (v !== 0) {
          a[high][j] = b.add(a[high][j], b.mul(t, v));
        }
      }
    }
  }
  function right(a: number[][], root: number, u: number) {
    const minus = b.neg(u);
    for (const { high, low, sign } of edges[root]) {
      const t = [minus, u][Number(sign === 1)];
      for (const row of a) {
        if (row[high] !== 0) {
          row[low] = b.add(row[low], b.mul(t, row[high]));
        }
      }
    }
  }
  function word(factors: readonly Factor[]) {
    const result = identity(m.weights.length);
    for (const { root, parameter } of factors) {
      right(result, root, parameter);
    }
    return result;
  }
  return { left, right, word };
}
