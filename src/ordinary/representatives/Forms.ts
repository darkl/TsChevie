import type { Field } from './Field.js';
import { identity, matrices, type Matrix, table, reversal, equal } from './Matrix.js';

/** The split w_n or the symplectic form with upper-right block w_(n/2). */
export function standardForm(b: Field, n: number, alternating: boolean) {
  const J = reversal(n);
  if (alternating) {
    for (let i = n / 2; i < n; i++) {
      J[i][n - 1 - i] = b.neg(1);
    }
  }
  return J;
}

function basis(b: Field, H: Matrix) {
  const { add, mul } = b,
    vectors = identity(H.length);
  function inner(v: number[], w: number[]) {
    let s = 0;
    for (const [i, x] of v.entries()) {
      if (x !== 0) {
        for (const [j, y] of w.entries()) {
          if (y !== 0) {
            s = add(s, mul(x, mul(H[i][j], y)));
          }
        }
      }
    }
    return s;
  }
  function plus(v: number[], c: number, w: number[]) {
    return v.map((x, i) => add(x, mul(c, w[i])));
  }
  function scale(c: number, v: number[]) {
    return v.map((x) => mul(c, x));
  }
  return { vectors, inner, scale, plus };
}

/** Hyperbolic pairs, keeping the first available isotropic vector. */
export function symplecticFrame(b: Field, H: Matrix) {
  const { vectors, inner, scale, plus } = basis(b, H);
  const n = H.length;
  const columns = identity(n);
  for (let i = 0; i < n / 2; i++) {
    const u = vectors.shift()!;
    const j = vectors.findIndex((w) => inner(u, w) !== 0);
    if (j < 0) {
      throw new Error('Degenerate alternating form');
    }
    const [v] = vectors.splice(j, 1);
    const w = scale(b.inverse(inner(u, v)), v);
    columns[i] = u;
    columns[n - 1 - i] = w;
    for (const [k, t] of vectors.entries()) {
      vectors[k] = plus(plus(t, inner(w, t), u), b.neg(inner(u, t)), w);
    }
  }
  return table(n, (i, j) => columns[j][i]);
}

/** Diagonalize to ones followed by at most one nonsquare. Two equal
 * nonsquares cancel by writing their inverse as a sum of two squares. */
function orthogonalFrame(b: Field, H: Matrix) {
  const { vectors, inner, scale, plus } = basis(b, H);
  const square = new Map<number, number>();
  for (let i = 0; i < b.size; i++) {
    const d = b.mul(i, i);
    if (!square.has(d)) {
      square.set(d, i);
    }
  }
  const columns: number[][] = [];
  let extra: number[] | undefined;
  for (const [i, x] of vectors.entries()) {
    let v = x;
    if (inner(v, v) === 0) {
      const j = vectors.findIndex((y, k) => k > i && inner(v, y) !== 0);
      if (j < 0) {
        throw new Error('Degenerate symmetric form');
      }
      const y = vectors[j];
      if (inner(y, y) === 0) {
        v = plus(v, 1, y);
      } else {
        vectors[j] = x;
        v = y;
      }
    }
    const norm = inner(v, v);
    for (let j = i + 1; j < vectors.length; j++) {
      const y = vectors[j];
      vectors[j] = plus(y, b.neg(b.mul(inner(v, y), b.inverse(norm))), v);
    }
    const root = square.get(b.inverse(norm));
    if (root !== undefined) {
      columns.push(scale(root, v));
      continue;
    }
    const u = scale(square.get(b.mul(b.generator, b.inverse(norm)))!, v);
    if (extra === undefined) {
      extra = u;
      continue;
    }
    for (const [d, s] of square) {
      const t = square.get(b.add(b.inverse(b.generator), b.neg(d)));
      if (t !== undefined) {
        columns.push(plus(scale(s, u), t, extra), plus(scale(b.neg(t), u), s, extra));
        extra = undefined;
        break;
      }
    }
    if (extra !== undefined) {
      throw new Error('Missing norm in a binary space');
    }
  }
  if (extra !== undefined) {
    columns.push(extra);
  }
  return table(H.length, (i, j) => columns[j][i]);
}

/** P^t J P=H. Check the actual form after transport, including its scale. */
export function transport(b: Field, H: Matrix, J: Matrix, alternating: boolean) {
  const a = matrices(b);
  let p: Matrix;
  if (alternating) {
    p = a.solve(symplecticFrame(b, H)).inverse;
  } else {
    p = a.times(orthogonalFrame(b, J), a.solve(orthogonalFrame(b, H)).inverse);
  }
  if (!equal(a.times(a.star(p), a.times(J, p)), H)) {
    throw new Error('Mismatched rational forms');
  }
  return p;
}
