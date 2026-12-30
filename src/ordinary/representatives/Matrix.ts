import type { Field } from './Field.js';

export type Matrix = readonly (readonly number[])[];

export function table(n: number, entry: (i: number, j: number) => number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => entry(i, j)));
}

export function identity(n: number) {
  return table(n, (i, j) => Number(i === j));
}

export function reversal(n: number) {
  return table(n, (i, j) => Number(i + j === n - 1));
}

export function equal(a: Matrix, b: Matrix) {
  return (
    a.length === b.length &&
    a.every((r, i) => r.length === b[i].length && r.every((x, j) => x === b[i][j]))
  );
}

export function direct(blocks: readonly Matrix[]) {
  const size = blocks.reduce((s, b) => s + b.length, 0);
  const a = table(size, () => 0);
  let start = 0;
  for (const b of blocks) {
    for (const [i, row] of b.entries()) {
      for (const [j, x] of row.entries()) {
        a[i + start][j + start] = x;
      }
    }
    start += b.length;
  }
  return a;
}

/** Column convention. A conjugator P sends A to P A P^-1. */
export function matrices(f: Field, conjugation: number = 1) {
  const { add, neg, mul } = f;
  function times(a: Matrix, b: Matrix) {
    const c = table(a.length, () => 0);
    for (const [i, row] of a.entries()) {
      for (const [k, x] of row.entries()) {
        if (x === 0) {
          continue;
        }
        for (const [j, y] of b[k].entries()) {
          if (y !== 0) {
            c[i][j] = add(c[i][j], mul(x, y));
          }
        }
      }
    }
    return c;
  }
  function solve(a: Matrix) {
    const n = a.length;
    const b = a.map((r) => [...r]),
      c = identity(n);
    let determinant = 1;
    for (let j = 0; j < n; j++) {
      const i = b.findIndex((r, k) => k >= j && r[j] !== 0);
      if (i < 0) {
        throw new RangeError('Singular change of basis');
      }
      if (i !== j) {
        [b[i], b[j]] = [b[j], b[i]];
        [c[i], c[j]] = [c[j], c[i]];
        determinant = neg(determinant);
      }
      determinant = mul(determinant, b[j][j]);
      const u = f.inverse(b[j][j]);
      b[j] = b[j].map((x) => mul(x, u));
      c[j] = c[j].map((x) => mul(x, u));
      for (let k = 0; k < n; k++) {
        if (k === j || b[k][j] === 0) {
          continue;
        }
        const v = neg(b[k][j]);
        for (let l = 0; l < n; l++) {
          b[k][l] = add(b[k][l], mul(v, b[j][l]));
          c[k][l] = add(c[k][l], mul(v, c[j][l]));
        }
      }
    }
    return { inverse: c, determinant };
  }
  function star(a: Matrix) {
    return table(a.length, (i, j) => f.pow(a[j][i], conjugation));
  }
  function conjugate(p: Matrix, a: Matrix) {
    return times(times(p, a), solve(p).inverse);
  }
  function tensor(a: Matrix, b: Matrix) {
    const d = b.length;
    return table(a.length * d, (i, j) =>
      mul(a[Math.floor(i / d)][Math.floor(j / d)], b[i % d][j % d]),
    );
  }
  function checkForm(a: Matrix, gram: Matrix, multiplier: number = 1) {
    if (
      !equal(
        times(star(a), times(gram, a)),
        gram.map((r) => r.map((x) => mul(x, multiplier))),
      )
    ) {
      throw new Error('The matrix fails the invariant form identity');
    }
  }
  /** Nonnegative matrix power, with integer exponents beyond the field size. */
  function power(g: Matrix, e: bigint) {
    let t = g,
      w = identity(g.length);
    while (e > 0n) {
      if (e % 2n === 1n) {
        w = times(w, t);
      }
      e /= 2n;
      if (e > 0n) {
        t = times(t, t);
      }
    }
    return w;
  }
  return { times, solve, star, conjugate, tensor, checkForm, power };
}

export type Algebra = ReturnType<typeof matrices>;
