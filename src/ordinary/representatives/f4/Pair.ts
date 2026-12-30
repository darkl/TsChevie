import { reflection } from './Factor.js';
import type { descent } from './Descent.js';
import { parameter } from './Roots.js';
import type { OrdinaryF4Root } from '../Types.js';

export function positive(root: number, parameter: number = 1): OrdinaryF4Root {
  return { root, parameter, sign: 1 };
}

type Chart = ReturnType<typeof descent>;

/** The two long planes and their short off-diagonal root.
 * Calculate R(c1 c2)^((q-1)/2) in a common symplectic frame
 * (local.tex, rootmark). A permutation on the two planes alone
 * would miss the Frobenius scalar R. */
export function longPair(d: Chart, q: number, linear: boolean, j: number) {
  const { R, w, coefficient, scale } = d,
    { E, a, root } = R;
  let [i, k, exchange, gamma] = [1, 23, 14, 16];
  if (linear) {
    [i, k, exchange, gamma] = [0, 21, 12, 14];
  }
  const n = R.evaluate(R.lift(reflection(E, 0), [exchange]));
  const c0 = parameter(R, k, a.conjugate(n, root(i)));
  let t = 1,
    u = 1,
    v = E.generator;
  if (w[i] === k) {
    u = coefficient(i, k);
    if (E.size !== q * q) {
      v = E.pow(v, q * q + 1);
    }
  } else {
    t = scale(i);
    u = scale(k);
    if (E.size > q) {
      v = E.pow(v, (E.size - 1) / (q - 1));
    }
  }
  const r = coefficient(gamma);
  function mark() {
    return E.mul(r, E.pow(E.mul(E.mul(t, u), E.inverse(c0)), (q - 1) / 2));
  }
  let target = 1;
  if (j % 2 !== 0) {
    target = E.neg(1);
  }
  if (mark() !== target) {
    t = E.mul(t, v);
    if (w[i] === k) {
      u = E.mul(u, E.pow(v, q));
    }
  }
  if (mark() !== target) {
    throw new Error('Inconsistent long-pair sign');
  }
  return [positive(i, t), positive(k, u)];
}

/** Translate a regular component by s^j. In the isolated charts
 * s has its only nonzero turn at the omitted node, 1/m for m=3,4.
 * Solving (q w - I)h=s gives the two end-root multipliers below.
 * Other simple coefficients are unchanged. */
export function translate(d: Chart, q: number, k: number, u: OrdinaryF4Root[], j: number) {
  const {
    R: { E },
    w,
  } = d;
  const t = E.pow(E.generator, j);
  let c = 1;
  if (w[0] === k) {
    c = E.pow(t, q);
  }
  return u.map((x) => {
    if (x.root === 0) {
      return positive(0, E.mul(x.parameter, c));
    }
    if (x.root === k) {
      return positive(k, E.mul(x.parameter, t));
    }
    return x;
  });
}
