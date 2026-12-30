import { equal, identity } from '../Matrix.js';
import type { OrdinaryF4Root } from '../Types.js';
import { additiveTower } from './ArtinSchreier.js';
import { positive } from './Pair.js';
import { coordinate, f4Datum, type Roots } from './Roots.js';

interface Factor {
  readonly i: number;
  readonly x: number[];
}

interface Bracket {
  readonly i: number;
  readonly c: number;
  readonly left: number;
  readonly right: number;
}

/** Pinned straightening coefficients for moving X_i past X_j.
 * Above the sum the only possible extra root has bidegree 1,2 or
 * 2,1. These correction factors commute with one another. */
function brackets(R: Roots) {
  const roots = f4Datum().rootdec.slice(0, 24),
    { root, a } = R;
  const saved = new Map<number, Bracket[]>();
  return function terms(j: number, i: number) {
    const id = j * 24 + i,
      old = saved.get(id);
    if (old !== undefined) {
      return old;
    }
    const result: Bracket[] = [];
    saved.set(id, result);
    function lookup(left: number, right: number) {
      return roots.findIndex((r) =>
        r.every((x, k) => x === left * roots[j][k] + right * roots[i][k]),
      );
    }
    if (lookup(1, 1) === -1) {
      return result;
    }
    const X = root(i),
      Y = root(j);
    const Z = a.times(a.solve(a.times(X, Y)).inverse, a.times(Y, X));
    for (const [left, right] of [
      [1, 1],
      [2, 1],
      [1, 2],
    ]) {
      const k = lookup(left, right);
      if (k < 0) {
        continue;
      }
      const c = coordinate(R, k, Z);
      if (c !== 0) {
        result.push({ i: k, c, left, right });
      }
    }
    if (!equal(Z, R.evaluate(result.map((t) => positive(t.i, t.c))))) {
      throw new Error('Unexpected rank-two commutator');
    }
    return result;
  };
}

/** Solve H^-1 F(H)=c in the positive radical. At each height
 * replace (u,c) by (h u h^-1,h c F(h)^-1), clearing one coordinate
 * of c at a time. This retains the actual component generator even
 * when the extension degree of the base field is divisible by p. */
export function lang(R: Roots, origin: number[], cocycle: number[]): OrdinaryF4Root[] {
  const { E: b, a } = R,
    { add, neg, mul } = b;
  const raw = origin.map((i) => positive(i));
  if (cocycle.length === 0) {
    return raw;
  }
  const u0 = R.evaluate(raw),
    c0 = R.evaluate(cocycle.map((i) => positive(i)));
  if (!equal(a.times(u0, c0), a.times(c0, u0))) {
    throw new Error('Twist outside the unipotent centralizer');
  }
  let degree = 1;
  while (!equal(a.power(c0, BigInt(degree)), identity(26))) {
    degree *= b.data.characteristic;
  }
  const { times, basis, solve } = additiveTower(b, degree),
    terms = brackets(R);
  function nonzero(x: number[]) {
    return x.some((t) => t !== 0);
  }
  function collect(input: Factor[]) {
    const out: Factor[] = [];
    for (let i = 0; i < 24; i++) {
      if (!input.some((t) => t.i === i)) {
        continue;
      }
      let x = basis(0, 0),
        rest: Factor[] = [];
      for (const t of input) {
        if (t.i !== i) {
          rest.push(t);
          continue;
        }
        x = x.map((z, k) => add(z, t.x[k]));
        const moved: Factor[] = [];
        for (const y of rest) {
          moved.push(y);
          for (const h of terms(y.i, i)) {
            let z = times(y.x, t.x);
            if (h.left === 2) {
              z = times(z, y.x);
            }
            if (h.right === 2) {
              z = times(z, t.x);
            }
            moved.push({ i: h.i, x: z.map((v) => mul(v, h.c)) });
          }
        }
        rest = moved;
      }
      if (nonzero(x)) {
        out.push({ i, x });
      }
      input = rest;
    }
    return out;
  }
  function initial(w: number[]) {
    return collect(w.map((i) => ({ i, x: basis() })));
  }
  let c = initial(cocycle),
    u = initial(origin);
  for (let i = 0; i < 24; i++) {
    if (c[0]?.i !== i) {
      continue;
    }
    const y = c[0].x,
      x = solve(y);
    u = collect([{ i, x }, ...u, { i, x: x.map(neg) }]);
    c = collect([{ i, x }, ...c, { i, x: x.map((z, j) => neg(add(z, y[j]))) }]);
  }
  if (c.length !== 0 || u.some((t) => nonzero(t.x.slice(1)))) {
    throw new Error('Incomplete unipotent descent');
  }
  return u.map((t) => positive(t.i, t.x[0]));
}
