import type { Field } from '../Field.js';

/** A tower of degree-p Artin–Schreier extensions. Coordinates stay
 * in the entry field even when q^16 would not be a safe integer.
 * Each step adjoins z with z^p-z=t of absolute trace one, then
 * -t z^(p-1) has absolute trace one for the next step. */
export function additiveTower(b: Field, degree: number) {
  const p = b.data.characteristic,
    { mul, neg, add } = b;
  let trace = 0;
  for (let y = 1; y < b.size; y *= p) {
    let x = y,
      v = 0;
    for (let j = 1; j < b.size; j *= p) {
      v = add(v, x);
      x = b.pow(x, p);
    }
    if (v !== 0) {
      trace = mul(y, b.inverse(v));
      break;
    }
  }
  if (trace === 0) {
    throw new Error('Missing trace-one scalar');
  }
  type Entry = readonly [number, number];
  let products: Entry[][][] = [[[[0, 1]]]];
  for (let n = 1; n < degree; n *= p) {
    const lower = products;
    function product(i: number, j: number): Entry[] {
      const base = lower[i % n][j % n];
      const k = Math.floor(i / n) + Math.floor(j / n);
      if (k < p) {
        return base.map(([h, c]) => [h + n * k, c]);
      }
      const out: Entry[] = [];
      for (const [h, c] of base) {
        out.push([h + n * (k - p + 1), c]);
        for (const [l, d] of lower[h][n - 1]) {
          out.push([l + n * (k - p), mul(mul(c, d), trace)]);
        }
      }
      return out;
    }
    products = Array.from({ length: n * p }, (_, i) =>
      Array.from({ length: n * p }, (_, j) => product(i, j)),
    );
    trace = neg(trace);
  }
  function basis(i: number = 0, t: number = 1) {
    const x = Array<number>(degree).fill(0);
    x[i] = t;
    return x;
  }
  function times(x: number[], y: number[]) {
    const z = basis(0, 0);
    for (let i = 0; i < degree; i++) {
      if (x[i] === 0) {
        continue;
      }
      for (let j = 0; j < degree; j++) {
        if (y[j] === 0) {
          continue;
        }
        const t = mul(x[i], y[j]);
        for (const [k, c] of products[i][j]) {
          z[k] = add(z[k], mul(t, c));
        }
      }
    }
    return z;
  }
  function power(x: number[], e: number) {
    let y = basis(),
      a = x;
    while (e > 0) {
      if (e % 2 === 1) {
        y = times(y, a);
      }
      e = Math.floor(e / 2);
      if (e > 0) {
        a = times(a, a);
      }
    }
    return y;
  }
  // In this ordered basis F-1 is strictly triangular, with kernel
  // precisely the first line. Its first off-diagonal cannot vanish.
  const delta = products.map((_, i) => {
    const v = power(basis(i), b.size);
    v[i] = add(v[i], neg(1));
    if (v.slice(i).some((x) => x !== 0)) {
      throw new Error('Inconsistent Artin-Schreier basis');
    }
    return v;
  });
  function solve(target: number[]) {
    const v = target.slice(),
      x = basis(0, 0);
    if (v[degree - 1] !== 0) {
      throw new Error('Nonzero trace in a Lang step');
    }
    for (let i = degree - 1; i >= 1; i--) {
      x[i] = mul(v[i - 1], b.inverse(delta[i][i - 1]));
      for (let j = 0; j < i; j++) {
        v[j] = add(v[j], neg(mul(x[i], delta[i][j])));
      }
    }
    return x;
  }
  return { basis, times, solve };
}
