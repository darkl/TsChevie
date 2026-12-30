import type { Field } from '../Field.js';
import { identity, matrices, table, type Matrix } from '../Matrix.js';
import type { Module } from './Module.js';
import { arrows } from './Roots.js';

/** Coordinate extraction for small Lie subspaces of End(V).
 * The change rows also give all linear relations among the inputs. */
export function span(b: Field, input: Matrix) {
  const { add, mul, neg, inverse } = b;
  const rows: { v: number[]; c: number[]; j: number }[] = [];
  const pivots: number[] = [],
    relations: number[][] = [];
  const I = identity(input.length);
  function reduce(v: number[], c: number[]) {
    for (const h of rows) {
      const x = neg(v[h.j]);
      if (x === 0) {
        continue;
      }
      for (let j = h.j; j < v.length; j++) {
        v[j] = add(v[j], mul(x, h.v[j]));
      }
      for (let j = 0; j < c.length; j++) {
        c[j] = add(c[j], mul(x, h.c[j]));
      }
    }
  }
  for (const [i, r] of input.entries()) {
    const v = r.slice(),
      c = I[i];
    reduce(v, c);
    const j = v.findIndex((x) => x !== 0);
    if (j < 0) {
      relations.push(c);
      continue;
    }
    const t = inverse(v[j]);
    rows.push({ v: v.map((x) => mul(x, t)), c: c.map((x) => mul(x, t)), j });
    pivots.push(i);
  }
  function coordinates(x: readonly number[]) {
    const v = x.slice(),
      c = Array<number>(input.length).fill(0);
    reduce(v, c);
    if (v.some((x) => x !== 0)) {
      throw new Error('Vector outside the Lie subspace');
    }
    return c.map(neg);
  }
  return { pivots, relations, coordinates };
}

export function linear(b: Field, v: readonly number[], space: Matrix) {
  const w = Array<number>(space[0].length).fill(0);
  for (const [i, x] of v.entries()) {
    if (x === 0) {
      continue;
    }
    for (const [j, y] of space[i].entries()) {
      w[j] = b.add(w[j], b.mul(x, y));
    }
  }
  return w;
}

/** Matrix operations on invariant subspaces over the current field. */
export function lie(b: Field) {
  const a = matrices(b);
  function difference(X: Matrix, Y: Matrix) {
    return table(X.length, (i, j) => b.add(X[i][j], b.neg(Y[i][j])));
  }
  function bracket(X: Matrix, Y: Matrix) {
    return difference(a.times(X, Y), a.times(Y, X));
  }
  function product(M: Matrix, v: readonly number[]) {
    return M.map((r) => r.reduce((s, y, j) => b.add(s, b.mul(y, v[j])), 0));
  }
  function combine(v: readonly number[], space: readonly Matrix[]) {
    return table(space[0].length, (i, j) =>
      v.reduce((s, x, k) => b.add(s, b.mul(x, space[k][i][j])), 0),
    );
  }
  function subspace(space: readonly Matrix[], test: (M: Matrix) => number[]) {
    const { relations } = span(b, space.map(test));
    return relations.map((v) => combine(v, space));
  }
  return { difference, bracket, product, combine, subspace };
}

/** Chevalley generators of the ambient Lie algebra in End(V). */
export function generators(m: Module, b: Field) {
  const a = matrices(b);
  const n = m.weights.length;
  const basis = m.K.map((_, i) =>
    table(n, (j, k) => {
      if (j !== k) {
        return 0;
      }
      if (m.weights[j][i] < 0) {
        return b.neg(1);
      }
      return m.weights[j][i];
    }),
  );
  for (const R of arrows(m)) {
    const X = table(n, () => 0);
    for (const { high, low, sign } of R) {
      X[high][low] = [1, b.neg(1)][Number(sign < 0)];
    }
    basis.push(X, a.star(X));
  }
  return basis;
}

/** Find a rational Cartan of the connected A₃²A₁ centralizer
 * inside the unique Borel of its regular unipotent. On the 56
 * the four simple summands are two tensor products of natural
 * fours and two exterior squares tensored with a doublet.
 * The joint kernel of the regular centralizer consists of their
 * highest lines. Their simultaneous stabilizer is a Borel. */
export function borel(m: Module, b: Field, S: Matrix, U: Matrix) {
  const a = matrices(b),
    { bracket, subspace, product } = lie(b);
  const n = m.weights.length;
  const h = subspace(generators(m, b), (x) => bracket(x, S).flat());
  const c = subspace(h, (x) => bracket(x, U).flat());
  const lines = span(
    b,
    identity(n).map((v) => c.flatMap((x) => product(x, v))),
  ).relations;
  if (h.length !== 33 || c.length !== 7 || lines.length !== 4) {
    throw new Error(
      'Wrong Coxeter centralizer dimensions ' + [h.length, c.length, lines.length].join(),
    );
  }
  const B = subspace(h, (X) =>
    lines.flatMap((v) => {
      const y = product(X, v);
      // Project to V / lines using an echelon complement.
      return complement(y);
    }),
  );
  function complement(v: number[]) {
    const result = v.slice();
    for (const r of lines) {
      let j = r.length - 1;
      while (r[j] === 0) {
        j--;
      }
      const c = b.neg(result[j]);
      for (let i = 0; i <= j; i++) {
        result[i] = b.add(result[i], b.mul(c, r[i]));
      }
    }
    return result;
  }
  if (B.length !== 20) {
    throw new Error('Wrong Coxeter Borel dimension ' + B.length);
  }
  const torus: Matrix[] = [];
  let central = B;
  let power = 1n;
  while (power < BigInt(n)) {
    power *= BigInt(b.size) ** 2n;
  }
  // A q²-power fixes the eigenvalues, even on exchanged factors.
  // Centralize each semisimple lift before taking the next one.
  while (torus.length < 7) {
    let t: Matrix | undefined;
    const basis = torus.map((x) => x.flat());
    for (const x of central) {
      const y = a.power(x, power);
      if (span(b, [...basis, y.flat()]).pivots.length > torus.length) {
        t = y;
        break;
      }
    }
    if (t === undefined) {
      throw new Error('Missing rational toral direction');
    }
    torus.push(t);
    central = subspace(central, (x) => bracket(x, t).flat());
  }
  const images = torus.flatMap((t) => B.map((x) => bracket(t, x)));
  const radical = span(
    b,
    images.map((x) => x.flat()),
  ).pivots.map((i) => images[i]);
  if (radical.length !== 13 || central.length !== 7) {
    throw new Error('Incomplete Coxeter Cartan');
  }
  return { torus, lines, radical };
}
