import { adjointE6Green } from '../src/unipotent/class-functions/irreducible/e6/Green.js';
import { minuscule } from '../src/ordinary/representatives/minuscule/Module.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import type { Matrix } from '../src/ordinary/representatives/Matrix.js';

/** Independent fixed Borel count. For each relative Weyl element
 * use its lexicographically first reduced gallery from the base
 * chamber. Its intermediate chambers are forced by the endpoint. */
export function fixedBorels(
  q: number,
  form: 'split' | 'twisted',
  u: Matrix,
  onChamber?: (a: Matrix) => void,
) {
  const twisted = form === 'twisted',
    m = minuscule(u.length === 27 ? 6 : 7),
    W = m.datum;
  const b = fields(q, twisted).base;
  const { add, mul, neg } = b;
  const axes = m.graph.flatMap((j, i) => {
    if (!twisted || i === j) {
      return [[i]];
    }
    if (i < j) {
      return [[i, j]];
    }
    return [];
  });
  // conjugation by x_i(t)n_i in the two-dimensional strings
  function panel(g: number[][], i: number, t: number) {
    for (const { high, low } of m.pairs[i]) {
      const a = g[high],
        c = g[low];
      g[high] = c;
      g[low] = a.map((x, j) => add(neg(x), mul(t, c[j])));
    }
    for (const { high, low } of m.pairs[i]) {
      for (const row of g) {
        const x = row[high];
        row[high] = add(mul(x, t), row[low]);
        row[low] = neg(x);
      }
    }
  }
  function visit(w: readonly number[], a: Matrix) {
    onChamber?.(a);
    let count = 1;
    for (const orbit of axes) {
      const i = orbit[0],
        { high, low } = m.pairs[i][0];
      if (w[i] >= W.N || a[high][low] !== 0) {
        continue;
      }
      let next = w;
      for (const j of orbit) {
        next = W.generators[j].map((k) => next[k]);
      }
      if (next.findIndex((k) => k >= W.N) !== i) {
        continue;
      }
      for (let t = 0; t < q ** orbit.length; t++) {
        const g = a.map((row) => row.slice());
        panel(g, i, t);
        if (orbit.length === 2) {
          panel(g, orbit[1], b.pow(t, q));
        }
        count += visit(next, g);
      }
    }
    return count;
  }
  return visit(
    W.roots.map((_, i) => i),
    u,
  );
}

export function predictedFlags(q: number, form: 'split' | 'twisted', slot: number) {
  const order = (q - 1) ** 4 * (q - 1 + 2 * Number(form === 'twisted')) ** 2;
  const table = q % 2 === 0 ? adjointE6Green(form) : adjointE6Green(form, q % 3 === 0 ? 3 : 'good');
  const index = table.torusOrders.findIndex(
    (p) =>
      p.evaluate(97).toBigInt() === BigInt(96 ** 4 * (96 + 2 * Number(form === 'twisted')) ** 2),
  );
  if (table.torusOrders[index].evaluate(q).toBigInt() !== BigInt(order)) {
    throw new Error('Wrong Borel torus');
  }
  return Number(table.green[index][slot].evaluate(q).toBigInt());
}
