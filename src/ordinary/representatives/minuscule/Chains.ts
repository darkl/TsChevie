import type { Field } from '../Field.js';
import { identity, matrices, table, type Matrix } from '../Matrix.js';
import { lie, span, linear, type borel } from './Lie.js';

/** Simultaneous left eigenlines. Split a nonscalar restriction
 * by the square character of shifted eigenvalues. All eigenvalues
 * are in E. A shift by an eigenvalue always splits off its kernel. */
function lines(E: Field, operators: Matrix[]) {
  const a = matrices(E);
  function split(A: Matrix, V: number[][]): number[][][] {
    const basis = span(E, V),
      n = V.length;
    const X = V.map((v) => basis.coordinates(linear(E, v, A)));
    if (X.every((r, i) => r.every((x, j) => x === Number(i === j) * X[0][0]))) {
      return [V];
    }
    for (let shift = 0; shift < E.size; shift++) {
      let c = shift - (E.size - E.generator);
      if (c < 0) {
        c += E.size;
      }
      const M = table(n, (i, j) => E.add(X[i][j], Number(i === j) * c));
      const y = a.power(M, (BigInt(E.size) - 1n) / 2n);
      const pieces: number[][][] = [];
      for (const s of [1, E.neg(1), 0]) {
        const { relations } = span(
          E,
          table(n, (i, j) => E.add(y[i][j], Number(i === j) * s)),
        );
        if (relations.length !== 0) {
          pieces.push(relations.map((r) => linear(E, r, V)));
        }
      }
      if (pieces.length > 1) {
        return pieces.flatMap((W) => split(A, W));
      }
    }
    throw new Error('Inseparable Cartan action');
  }
  let spaces = [identity(operators[0].length)];
  for (const operator of operators) {
    spaces = spaces.flatMap((V) => (V.length === 1 ? [V] : split(operator, V)));
  }
  if (spaces.length !== operators[0].length) {
    throw new Error('Coincident root characters');
  }
  return spaces.map(([v]) => {
    const j = v.findIndex((x) => x !== 0);
    const eigen = operators.map((A) => E.mul(E.inverse(v[j]), linear(E, v, A)[j]));
    return { v, eigen };
  });
}

/** Read the simple entries of u from Ad(u)h − h in the radical.
 * No logarithm is required at p=3. Index the two A3 chains by
 * their Cartan brackets. */
export function chains(b: Field, E: Field, B: ReturnType<typeof borel>, U: Matrix) {
  const { torus, radical } = B;
  const { bracket, difference } = lie(b),
    a = matrices(b);
  const basis = span(
    b,
    radical.map((x) => x.flat()),
  );
  const ad = torus.map((h) => radical.map((x) => basis.coordinates(bracket(h, x).flat())));
  const roots = lines(E, ad);
  const pos = span(
    E,
    roots.map((x) => x.v),
  );
  const abelian = new Set(roots.map((_, i) => i));
  // The non-simple roots span the derived algebra, also at three.
  for (const [i, x] of radical.entries()) {
    for (const y of radical.slice(i + 1)) {
      const c = pos.coordinates(basis.coordinates(bracket(x, y).flat()));
      for (const [j, u] of c.entries()) {
        if (u !== 0) {
          abelian.delete(j);
        }
      }
    }
  }
  const ag = lie(E);
  const undo = a.solve(U).inverse;
  const unip = torus.map((h) =>
    pos.coordinates(basis.coordinates(difference(a.times(a.times(U, h), undo), h).flat())),
  );
  const simple = Array.from(abelian, (i) => {
    const { v, eigen } = roots[i];
    const j = eigen.findIndex((x) => x !== 0);
    const coefficient = E.neg(E.mul(unip[j][i], E.inverse(eigen[j])));
    if (coefficient === 0) {
      throw new Error('Nonregular Coxeter projection');
    }
    const X = ag.combine(
      v.map((c) => E.mul(c, coefficient)),
      radical,
    );
    return { X, eigen };
  });
  const graph: number[][] = simple.map(() => []);
  for (const [i, x] of simple.entries()) {
    for (let j = 0; j < i; j++) {
      if (ag.bracket(x.X, simple[j].X).some((r) => r.some((v) => v !== 0))) {
        graph[i].push(j);
        graph[j].push(i);
      }
    }
  }
  const paths = graph.flatMap((adj, i) => {
    if (adj.length === 0) {
      return [[i]];
    }
    if (adj.length === 2) {
      return [[adj[0], i, adj[1]]];
    }
    return [];
  });
  if (simple.length !== 7 || paths.length !== 3 || paths.flat().length !== 7) {
    throw new Error('Wrong A3+A1+A3 chains');
  }
  const D = matrices(E).solve(simple.map((t) => t.eigen)).inverse;
  const K = table(7, (i, j) => {
    if (i === j) {
      return 2;
    }
    if (graph[i].includes(j)) {
      return E.neg(1);
    }
    return 0;
  });
  const coroot = matrices(E).times(D, K);
  const top = span(b, B.lines);
  const acts = torus.map((h) => B.lines.map((v) => top.coordinates(ag.product(h, v))));
  const highest = lines(E, acts).map(({ v, eigen }) => ({
    v: linear(E, v, B.lines),
    weight: linear(E, eigen, coroot),
  }));
  if (highest.some(({ weight }) => weight.some((x) => x !== 0 && x !== 1))) {
    throw new Error('Nonminuscule branch');
  }
  const image = simple.map(({ eigen, X }) => {
    const j = simple.findIndex((y) => eigen.every((e, i) => E.pow(e, b.size) === y.eigen[i]));
    if (j < 0 || !X.every((r, i) => r.every((x, k) => E.pow(x, b.size) === simple[j].X[i][k]))) {
      throw new Error('Unpinned Coxeter return');
    }
    return j;
  });
  const one = paths.find((p) => p.length === 1)![0];
  const perpendicular = ag.combine(
    coroot.map((r) => r[one]),
    torus,
  );
  if (perpendicular.some((r) => r.some((v) => v >= b.size))) {
    throw new Error('Nonrational A1 coroot');
  }
  return { paths, simple, image, highest, perpendicular };
}
