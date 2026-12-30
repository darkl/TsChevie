import type { Field } from '../Field.js';
import { transport, standardForm } from '../Forms.js';
import { matrices, table } from '../Matrix.js';
import { classical } from './Factor.js';

/** A negative signed 2-cycle in the perpendicular C2. Descend
 * the four eigenlines with a Frobenius-stable alternating pairing
 * and normalize the columns back to a symplectic matrix. */
export function rotation(E: Field, b: Field, reverse: boolean) {
  const q = b.size,
    a = matrices(E),
    z = E.generator;
  const V = table(4, (i, j) => E.pow(z, i * q ** [0, 1, 3, 2][j]));
  const d = E.add(z, E.neg(E.pow(z, q * q)));
  const c = [d, E.pow(d, q)];
  const J = standardForm(E, 4, true);
  const M = J.map((r, i) => r.map((x) => E.mul(x, c[Math.min(i, 3 - i)])));
  const P = a.solve(V).inverse;
  const h = a.times(a.star(P), a.times(M, P));
  if (h.some((r) => r.some((x) => x >= q))) {
    throw new Error('Signed 2-cycle did not descend');
  }
  const T = a.times(transport(b, h, J, true), V);
  for (let j = 0; j < 2; j++) {
    const v = E.inverse(c[j]);
    for (const row of T) {
      row[3 - j] = E.mul(row[3 - j], v);
    }
  }
  if (reverse) {
    for (const row of T) {
      [row[0], row[1]] = [row[1], row[0]];
      [row[2], row[3]] = [row[3], row[2]];
    }
  }
  a.checkForm(T, J);
  return classical(E, 2, true).factor(T);
}
