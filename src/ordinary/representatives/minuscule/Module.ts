import { fractions, inverse } from '../../../algebra/Matrix.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import type { Field } from '../Field.js';
import { identity, table, type Matrix } from '../Matrix.js';

function reflection(cartan: Matrix, w: readonly number[], i: number) {
  return w.map((x, j) => x - w[i] * cartan[j][i]);
}

function orbit(cartan: Matrix, start: readonly number[]) {
  const result = [start.slice()],
    seen = new Set([start.join()]);
  for (const w of result) {
    for (let i = 0; i < w.length; i++) {
      const y = reflection(cartan, w, i);
      if (!seen.has(y.join())) {
        result.push(y);
        seen.add(y.join());
      }
    }
  }
  return result;
}

// Cass–Gu–Zelingher, tsprograms 66dedc6, weyl-representations.ts:
// breadth first from the highest weight, then pair by the longest
// element. Its fixed points retain discovery order.
function construct(rank: 6 | 7) {
  const datum = rootdatum(('E' + rank) as 'E6' | 'E7');
  const K = datum.cartan;
  const axes = identity(rank);
  let graph = [5, 1, 4, 3, 2, 0],
    order = [0, 5, 2, 4, 1, 3],
    charge = [1, 0, -1, 0, 1, -1],
    node = 0;
  let extra: number[][] = [];
  if (rank === 7) {
    graph = [0, 1, 2, 3, 4, 5, 6];
    order = graph;
    charge = [0, 1, 0, 0, 1, 0, 1];
    node = 6;
    extra = orbit(K, axes[1]);
  }
  const raw = orbit(K, axes[node]);
  const left: number[][] = [],
    right: number[][] = [],
    fixed: number[][] = [];
  const seen = new Set<string>();
  for (const w of raw) {
    if (seen.has(w.join())) {
      continue;
    }
    const v = graph.map((j) => 0 - w[j]);
    if (v.join() === w.join()) {
      fixed.push(w);
    } else {
      left.push(w);
      right.push(v);
    }
    seen.add(w.join());
    seen.add(v.join());
  }
  const weights = [...left, ...fixed, ...right.reverse()];
  const index = new Map(weights.map((w, i) => [w.join(), i]));
  const pairs = K.map((_, i) =>
    weights.flatMap((w, j) => {
      if (w[i] !== 1) {
        return [];
      }
      return [{ high: j, low: index.get(reflection(K, w, i).join())! }];
    }),
  );
  const dual = inverse(fractions(K));
  const opposite = weights.map((w) => index.get(graph.map((j) => -w[j]).join())!);
  const signs = weights.map((w) => {
    const level = Number(
      dual
        .reduce(
          (s, row, i) => row.reduce((a, c) => a.add(c.mul(weights[0][i] - w[i])), s),
          dual[0][0].mul(0),
        )
        .toBigInt(),
    );
    return 1 - 2 * (level % 2);
  });

  return {
    rank,
    node,
    K,
    datum,
    dual,
    weights,
    signs,
    opposite,
    pairs,
    graph,
    order,
    charge,
    extra,
  };
}

export type Module = ReturnType<typeof construct>;
const cache = new Map<number, Module>();

/** The pinned fundamental module in the companion's column convention. */
export function minuscule(rank: 6 | 7): Module {
  let result = cache.get(rank);
  if (result === undefined) {
    result = construct(rank);
    cache.set(rank, result);
  }
  return result;
}

/** Longest-pairing form. On E₆ use this only with graph Frobenius. */
export function form(m: Module, b: Field) {
  const signs = [b.neg(1), 1];
  return table(
    m.weights.length,
    (i, j) => Number(m.opposite[i] === j) * signs[Number(m.signs[i] > 0)],
  );
}

/** Multiply x_i(t_i)n_i, then scale columns for the diagonal twist. */
export function section(m: Module, b: Field, digits: readonly number[], scales: readonly number[]) {
  const rows = identity(m.weights.length);
  for (const i of m.order.slice().reverse()) {
    for (const { high, low } of m.pairs[i]) {
      const r = rows[high];
      rows[high] = r.map((v, j) => b.add(b.mul(digits[i], v), b.neg(rows[low][j])));
      rows[low] = r;
    }
  }
  return rows.map((row) => row.map((x, j) => b.mul(x, scales[j])));
}
