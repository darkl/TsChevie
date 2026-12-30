import type { Field } from '../Field.js';
import type { Matrix } from '../Matrix.js';
import type { Module } from './Module.js';
import { arrows } from './Roots.js';

/** Find a natural 2r-space in the restriction and match its simple
 * arrows to E_ij - E_{-j,-i}. All roots, including the higher ones,
 * can then be read off on this one summand. */
export function vectorPin(m: Module, E: Field, nodes: number[], scales: number[]) {
  const R = arrows(m),
    r = nodes.length,
    n = 2 * r;
  const basis = Array<number>(n).fill(-1),
    c = Array<number>(n).fill(0);
  basis[0] = m.weights.findIndex((w) =>
    nodes.every(
      (k, j) => m.datum.roots[k].reduce((s, a, i) => s + a * w[i], 0) === Number(j === r - 1),
    ),
  );
  c[0] = 1;
  function entry(i: number, j: number, k: number) {
    const e = R[k].find((t) => t.high === basis[i]);
    if (e === undefined) {
      throw new Error('Missing D vector string');
    }
    let a = E.mul(c[i], E.inverse(scales[nodes.indexOf(k)]));
    const positive = i < r - 1;
    if ((e.sign === 1) !== positive) {
      a = E.neg(a);
    }
    if (basis[j] !== -1 && (basis[j] !== e.low || c[j] !== a)) {
      throw new Error('Inconsistent D vector pinning');
    }
    basis[j] = e.low;
    c[j] = a;
  }
  for (let i = 0; i < r - 1; i++) {
    entry(i, i + 1, nodes[r - 1 - i]);
  }
  entry(r - 2, r, nodes[0]);
  entry(r - 1, r + 1, nodes[0]);
  for (let i = r; i < n - 1; i++) {
    entry(i, i + 1, nodes[i - r + 1]);
  }
  if (new Set(basis).size !== n) {
    throw new Error('Incomplete D vector summand');
  }
  function parameter(i: number, j: number, k: number, t: number) {
    const e = R[k].find((v) => v.high === basis[i] && v.low === basis[j]);
    if (e === undefined) {
      throw new Error('Invalid vector arrow');
    }
    const x = E.mul(t, E.mul(c[i], E.inverse(c[j])));
    if (e.sign < 0) {
      return E.neg(x);
    }
    return x;
  }
  function check(X: Matrix, U: Matrix) {
    for (const [i, h] of basis.entries()) {
      for (const [j, l] of basis.entries()) {
        if (E.mul(X[h][l], c[j]) !== E.mul(U[i][j], c[i])) {
          throw new Error('Wrong D vector action');
        }
      }
    }
  }
  return { parameter, check };
}
