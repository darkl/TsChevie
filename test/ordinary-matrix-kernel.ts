import type { Field } from '../src/ordinary/representatives/Field.js';
import { identity, type Matrix } from '../src/ordinary/representatives/Matrix.js';

/** Independent reduced row echelon form and right kernel for matrix checks. */
export function eliminate(b: Field, rows: Matrix) {
  const r = rows.map((row) => [...row]),
    pivots: number[] = [];
  const n = rows[0].length;
  for (let j = 0; j < n; j++) {
    const i = pivots.length,
      k = r.findIndex((v, l) => l >= i && v[j] !== 0);
    if (k === -1) {
      continue;
    }
    [r[i], r[k]] = [r[k], r[i]];
    const a = b.inverse(r[i][j]);
    r[i] = r[i].map((x) => b.mul(a, x));
    for (let l = 0; l < r.length; l++) {
      if (l !== i) {
        const t = b.neg(r[l][j]);
        r[l] = r[l].map((x, h) => b.add(x, b.mul(t, r[i][h])));
      }
    }
    pivots.push(j);
  }
  const kernel = identity(n)
    .filter((_, j) => !pivots.includes(j))
    .map((v) => {
      const j = v.indexOf(1);
      for (const [i, k] of pivots.entries()) {
        v[k] = b.neg(r[i][j]);
      }
      return v;
    });
  return { rank: pivots.length, kernel };
}
