import type { Field } from '../Field.js';
import { equal, identity, type Matrix } from '../Matrix.js';

/** Factor a split D vector in elementary root matrices. Clear
 * one hyperbolic pair at a time. Isotropy kills the opposite
 * entry and proper orientation forces a diagonal final plane. */
export function eliminate(E: Field, u: Matrix) {
  const g = u.map((row) => row.slice()),
    n = g.length,
    r = n / 2;
  const { mul, add, inverse, neg } = E;
  const list: { i: number; j: number; parameter: number }[] = [];
  function shear(i: number, j: number, t: number) {
    if (t === 0) {
      return;
    }
    if (i === j || i + j === n - 1) {
      throw new Error('Invalid elementary D operation');
    }
    list.push({ i, j, parameter: t });
    g[i] = g[i].map((x, k) => add(x, mul(neg(t), g[j][k])));
    g[n - 1 - j] = g[n - 1 - j].map((x, k) => add(x, mul(t, g[n - 1 - i][k])));
  }
  for (let i = 0; i < r - 1; i++) {
    const h = n - 1 - i;
    if (g[i][i] === 0) {
      let k = g.findIndex((row, l) => l > i && l < h && row[i] !== 0);
      if (k < 0) {
        k = i + 1;
        shear(k, h, 1);
      }
      shear(i, k, 1);
    }
    for (const j of [i, h]) {
      const t = inverse(g[j][j]);
      for (let k = i + 1; k < h; k++) {
        shear(k, j, mul(g[k][j], t));
      }
    }
  }
  // The two n_{ij} factors have product diag(t,t^{-1}) on i,j.
  function diagonal(i: number, j: number, t: number) {
    if (t === 1) {
      return;
    }
    for (const x of [t, neg(1)]) {
      shear(i, j, x);
      shear(j, i, neg(inverse(x)));
      shear(i, j, x);
    }
  }
  const last = r - 1;
  for (let i = 0; i < last; i++) {
    diagonal(i, last, g[i][i]);
  }
  if (g[last][last] !== 1) {
    const z = E.pow(g[last][last], E.size / 2);
    diagonal(last - 1, n - 1 - last, z);
    diagonal(last - 1, last, inverse(z));
  }
  if (!equal(g, identity(n))) {
    throw new Error('Nontrivial D elimination remainder');
  }
  return list;
}
