import type { Field } from './Field.js';
import { identity, matrices, table, type Matrix } from './Matrix.js';

export interface NaturalModel {
  readonly model: 'G2' | 'F4';
  readonly weights: Matrix;
  readonly cartan: Matrix;
}

/** CGZ weight strings in a common pinning. In F4 the two short roots
 * have different zero strings. Work first with the integral middle
 * vectors u_i. The other middle vector pairs with coefficient one. */
export function naturalStrings({ model, weights, cartan }: NaturalModel, b: Field) {
  const { add, mul, neg } = b,
    n = weights.length;
  const a = matrices(b);
  const zero = weights.findIndex((w) => w.every((t) => t === 0));
  const positions = new Map(weights.map((w, i) => [w.join(), i]));
  function next(j: number, i: number, sign: number) {
    const name = weights[j].map((v, k) => v + sign * cartan[k][i]).join();
    const index = positions.get(name);
    if (index === undefined) {
      throw new Error('Incomplete natural weight string');
    }
    return index;
  }
  function root(i: number, t: number, sign: 1 | -1) {
    const u = identity(n);
    for (const [j, w] of weights.entries()) {
      if (sign * w[i] === -1) {
        u[next(j, i, sign)][j] = t;
      }
      if (sign * w[i] === -2) {
        const k = n - 1 - j;
        u[k][j] = mul(t, t);
        if (model === 'G2') {
          u[zero][j] = add(t, t);
          u[k][zero] = t;
        } else {
          const h = zero + i - 2;
          u[h][j] = t;
          u[k][h] = add(t, t);
          u[k][n - 1 - h] = t;
        }
      }
    }
    return u;
  }
  // Nonzero opposite norms alternate on the simple strings. Both
  // short simple root vectors have opposite norm one.
  function invariant() {
    const c = Array<number>(n).fill(0);
    for (const [i, w] of weights.entries()) {
      if (w.some((x) => Math.abs(x) === 2)) {
        c[i] = 1;
      }
    }
    for (let pass = 0; pass < n; pass++) {
      for (const [j, w] of weights.entries()) {
        if (c[j] === 0) {
          continue;
        }
        for (const [i, x] of w.entries()) {
          if (Math.abs(x) === 1) {
            c[next(j, i, -x)] = neg(c[j]);
          }
        }
      }
    }
    const h = table(n, (i, j) => Number(i + j === n - 1) * c[i]);
    if (model === 'G2') {
      if (b.data.characteristic === 2) {
        return undefined;
      }
      h[zero][zero] = neg(b.inverse(2));
    } else {
      h[zero][zero] = h[zero + 1][zero + 1] = neg(add(1, 1));
      h[zero][zero + 1] = h[zero + 1][zero] = neg(1);
    }
    return h;
  }
  /** Change the two zero columns to u_2/2, u_3-u_2/2 as for
   * the single short-root CGZ chart. Keep the integral lattice at two. */
  function adapt(g: Matrix, other: boolean = false) {
    let gram = invariant(),
      matrix = g;
    if (model === 'F4' && b.data.characteristic !== 2) {
      const T = identity(n);
      T[zero][zero] = b.inverse(2);
      T[zero][zero + 1] = neg(T[zero][zero]);
      if (other) {
        [T[zero], T[zero + 1]] = [T[zero + 1], T[zero]];
      }
      matrix = a.conjugate(a.solve(T).inverse, g);
      gram = a.times(a.star(T), a.times(gram!, T));
    }
    return { matrix, gram };
  }
  /** x_i(t)n_i in the order of the companion program's simple nodes. */
  function section(parameters: readonly number[]) {
    let g = identity(n);
    for (const [i, t] of parameters.entries()) {
      const v = a.times(root(i, neg(1), -1), root(i, 1, 1));
      g = a.times(g, a.times(root(i, add(1, t), 1), v));
    }
    return adapt(g);
  }
  return { root, section, adapt };
}
