import type { Fields, Field } from '../Field.js';
import { direct, table, type Matrix } from '../Matrix.js';
import type { OrdinaryF4Root } from '../Types.js';
import { positive } from './Pair.js';
import { coordinate, type Roots } from './Roots.js';

/** Pair of symmetric matrices in the weight-two space for 0200.
 * Their four common zeros (in odd characteristic) have the selected
 * Frobenius cycle type. At two use the three singular members. */
export function forms(tower: Fields, cycle: string) {
  const b = tower.base,
    q = b.size;
  function trace(E: Field, x: number) {
    let t = 0;
    for (let i = 1; i < E.size; i *= q) {
      t = E.add(t, x);
      x = E.pow(x, q);
    }
    if (t >= q) {
      throw new Error('Trace outside the entry field');
    }
    return t;
  }
  if (cycle === '3' || cycle === '31') {
    const E = tower.over(3),
      z = E.generator;
    // 1/f'(z) for the minimal polynomial f gives trace zero both
    // before and after multiplication by z. The three squares agree.
    const c = E.inverse(E.mul(E.add(z, E.neg(E.pow(z, q))), E.add(z, E.neg(E.pow(z, q * q)))));
    return [0, 1].map((k) => table(3, (i, j) => trace(E, E.mul(c, E.pow(z, i + j + k)))));
  }
  if (['21', '211', '4'].includes(cycle)) {
    const E = tower.over(2),
      z = E.generator;
    let c = 1;
    if (cycle === '4') {
      c = z;
    }
    // Two trace equations for c x² = y² with x quadratic, y rational.
    // A nonsquare c forces the square roots into the quartic field.
    return [0, 1].map((k) =>
      direct([
        table(2, (i, j) => trace(E, E.mul(c, E.pow(z, i + j + k)))),
        [[b.neg(trace(E, E.pow(z, k)))]],
      ]),
    );
  }
  let t = 1;
  if (cycle === '22') {
    t = b.generator;
  }
  return [direct([[[t]], [[b.neg(1)]], [[0]]]), direct([[[0]], [[1]], [[b.neg(1)]]])];
}

/** Read pinning constants on the divided-square vector (1,1,1)^2.
 * No division by two occurs in the group action. */
export function pencil(R: Roots, tower: Fields, label: string) {
  const { a, root, E } = R;
  const cycle = label.split('_(')[1]?.slice(0, -1) ?? '1111';
  const g = a.times(root(0), a.times(root(3), root(2)));
  const v = a.conjugate(g, root(1));
  const result: OrdinaryF4Root[] = [];
  function append(indices: number[], M: Matrix) {
    let k = 0;
    for (let i = 0; i < 3; i++) {
      for (let j = i; j < 3; j++) {
        const r = indices[k++],
          c = coordinate(R, r, v);
        if (c === 0) {
          throw new Error('Missing divided-square weight');
        }
        if (M[i][j] !== 0) {
          result.push(positive(r, E.mul(M[i][j], c)));
        }
      }
    }
  }
  const [A, B] = forms(tower, cycle);
  append([1, 5, 9, 8, 12, 15], A);
  append([4, 7, 11, 10, 14, 17], B);
  return result;
}
