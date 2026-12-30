import type { Field } from '../Field.js';
import { matrices, table, type Matrix } from '../Matrix.js';
import { form, type Module } from './Module.js';
import { action } from './Roots.js';

/** Restrict (v,w) ↦ ⟨v,(u−1)w⟩ to a complement of the common
 * left and right radical. The determinant changes by a square
 * under a basis change and by the multiplier to the rank under
 * diagonal conjugation. */
export function wall(m: Module, b: Field, u: Matrix) {
  const n = u.length;
  const a = matrices(b),
    { mul, add, inverse, neg } = b;
  const v = table(n, (i, j) => add(u[i][j], neg(Number(i === j))));
  const A = a.times(form(m, b), v);
  const pivots: number[] = [];
  for (let j = 0; j < n; j++) {
    const k = pivots.length;
    const i = v.findIndex((row, h) => h >= k && row[j] !== 0);
    if (i < 0) {
      continue;
    }
    [v[i], v[k]] = [v[k], v[i]];
    pivots.push(j);
    const d = inverse(v[k][j]);
    for (let r = k + 1; r < n; r++) {
      if (v[r][j] === 0) {
        continue;
      }
      const t = neg(mul(v[r][j], d));
      for (let h = j; h < n; h++) {
        v[r][h] = add(v[r][h], mul(t, v[k][h]));
      }
    }
  }
  const { determinant } = a.solve(pivots.map((i) => pivots.map((j) => A[i][j])));
  return { dimension: pivots.length, determinant };
}

/** On (3A1)″ there are twenty-four doublets and a tensor of three
 * doublets. The moving space has dimension 29, also at three. */
export function wallTriple(m: Module, b: Field, u: Matrix) {
  const pinned = action(m, b).word([1, 4, 6].map((root) => ({ root, parameter: 1 })));
  const x = wall(m, b, u),
    y = wall(m, b, pinned);
  if (x.dimension !== 29 || y.dimension !== 29) {
    throw new Error('Wrong moving dimension on (3A1)″');
  }
  if (b.pow(b.mul(x.determinant, y.determinant), (b.size - 1) / 2) === 1) {
    return 1;
  }
  return -1;
}
