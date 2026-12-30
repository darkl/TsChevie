import { models } from '../src/ordinary/representatives/Exceptional.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { rootSystem, f4Datum } from '../src/ordinary/representatives/f4/Roots.js';
import { reflection } from '../src/ordinary/representatives/f4/Factor.js';

/** Independent point count of the Springer fibre over a small prime
 * field. Each Weyl element has one chosen reduced expression. Every
 * fixed flag has a unique minimal gallery of this type from the
 * standard flag, all of whose intermediate flags must also be fixed. */
export function fixedFlags(
  p: number,
  u: Matrix,
  atFlag?: (m: Int32Array, indices: readonly number[]) => void,
) {
  const b = fields(p, false).base,
    W = f4Datum(),
    R = rootSystem(models.f4, b);
  if (b.data.characteristic !== p) {
    throw new Error('Use a prime field');
  }
  const n = 26;
  const roots = W.generators.map((_, i) => {
    const X = R.root(i);
    const row = X.findIndex((r, k) =>
      r.some((v, j) => j !== k && j + k !== 25 && j !== 12 && j !== 13 && v === 1),
    );
    const col = X[row].findIndex(
      (v, j) => j !== row && j + row !== 25 && j !== 12 && j !== 13 && v === 1,
    );
    return { row, col };
  });
  function entries(V: Matrix) {
    return V.flatMap((r, k) => r.flatMap((v, j) => (v === 0 ? [] : [[k, j, v]])));
  }
  const moves = roots.map((_, i) =>
    Array.from({ length: p }, (_, t) => {
      const P = R.a.times(R.root(i, t), R.evaluate(R.lift(reflection(b, 0), [i])));
      return { left: entries(R.a.solve(P).inverse), right: entries(P) };
    }),
  );
  const tmp = new Int32Array(n * n),
    frames = Array.from({ length: 25 }, () => new Int32Array(n * n));
  frames[0].set(u.flat());
  const positions = roots.map((r) => r.row * n + r.col);
  function visit(w: number[], k: number): number {
    let total = 1;
    const U = frames[k];
    atFlag?.(U, positions);
    for (const [i, r] of roots.entries()) {
      if (w[i] >= 24 || U[n * r.row + r.col] !== 0) {
        continue;
      }
      const v = W.generators[i].map((j) => w[j]);
      if (v.findIndex((j) => j >= 24) !== i) {
        continue;
      }
      const M = frames[k + 1];
      for (const { left, right } of moves[i]) {
        M.fill(0);
        tmp.fill(0);
        for (const [a, c, t] of left) {
          for (let j = 0; j < n; j++) {
            tmp[n * a + j] += U[n * c + j] * t;
          }
        }
        for (const [a, c, t] of right) {
          for (let j = 0; j < n; j++) {
            M[n * j + c] += tmp[n * j + a] * t;
          }
        }
        for (let j = 0; j < M.length; j++) {
          M[j] %= p;
        }
        total += visit(v, k + 1);
      }
    }
    return total;
  }
  return visit(
    W.roots.map((_, i) => i),
    0,
  );
}
