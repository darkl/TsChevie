import type { Field, Fields } from './Field.js';
import { matrices, table, type Matrix } from './Matrix.js';
import { symplecticFrame } from './Forms.js';
import type { QuadraticBlock } from './OrthogonalChains.js';
import { nonsplit } from './Two.js';

type Vector = readonly number[];
export interface Plane {
  readonly x: Vector;
  readonly y: Vector;
  readonly anisotropic: boolean;
}

/** The same trace-one basis vector as for an orthogonal plane, embedded
 * using the norm-compatible generator of the quadratic subfield. */
export function quadraticGenerator(E: Field, q: number) {
  const z = E.pow(E.generator, (E.size - 1) / (q * q - 1));
  return E.mul(z, E.inverse(E.add(z, E.pow(z, q))));
}

export function quadraticValue(b: Field, Q: Matrix, x: Vector) {
  let value = 0;
  for (const [i, v] of x.entries()) {
    if (v === 0) {
      continue;
    }
    for (let j = i; j < x.length; j++) {
      value = b.add(value, b.mul(Q[i][j], b.mul(v, x[j])));
    }
  }
  return value;
}

/** Construct a Witt basis from ordered hyperbolic pairs for the polar
 * space. Each anisotropic pair is normalized to (1,delta), then pairs of
 * identical nonsplit planes are replaced by two hyperbolic planes. */
export function quadraticFrames(tower: Fields) {
  const b = tower.base,
    q = b.size,
    a = matrices(b);
  let norm: number | undefined;
  function delta() {
    if (norm === undefined) {
      const E = tower.over(2);
      norm = E.pow(quadraticGenerator(E, q), q + 1);
    }
    return norm;
  }
  const one = nonsplit(b);
  // If Tr(x)=0 then sum_i one^(2^i) sum_{j<i} x^(2^j) solves z²+z=x.
  function trace(x: number) {
    let partial = 0,
      power = x,
      t = one,
      root = 0;
    for (let k = 1; k < q; k *= 2) {
      root = b.add(root, b.mul(t, partial));
      partial = b.add(partial, power);
      t = b.mul(t, t);
      power = b.mul(power, power);
    }
    return { partial, root };
  }
  function add(x: Vector, y: Vector, t: number = 1) {
    return x.map((v, i) => b.add(v, b.mul(t, y[i])));
  }
  function reduce(Q: Matrix, x: Vector, y: Vector): Plane {
    const c = quadraticValue(b, Q, x),
      d = quadraticValue(b, Q, y);
    if (c === 0) {
      return { x, y: add(y, x, d), anisotropic: false };
    }
    const root = b.pow(c, q / 2),
      inv = b.inverse(root);
    const u = x.map((v) => b.mul(v, inv)),
      v = y.map((w) => b.mul(w, root));
    const e = b.mul(c, d),
      anisotropic = trace(e).partial === 1;
    if (anisotropic) {
      return { x: u, y: add(v, u, trace(b.add(e, delta())).root), anisotropic };
    }
    const w = add(v, u, trace(e).root);
    return { x: add(u, w), y: w, anisotropic };
  }
  function join(planes: readonly Plane[]) {
    const result: Plane[] = [];
    let prior: Plane | undefined;
    for (const p of planes) {
      if (!p.anisotropic) {
        result.push(p);
        continue;
      }
      if (prior === undefined) {
        prior = p;
        continue;
      }
      const x = add(prior.x, p.x),
        z = add(prior.y, p.y);
      result.push(
        { x, y: add(prior.y, x, delta()), anisotropic: false },
        { x: z, y: add(p.x, z), anisotropic: false },
      );
      prior = undefined;
    }
    if (prior !== undefined) {
      result.push(prior);
    }
    return result;
  }
  function local({ h, diagonal }: QuadraticBlock) {
    const Q = table(h.length, (i, j) => {
      if (i === j) {
        return diagonal[i];
      }
      return Number(i < j) * h[i][j];
    });
    const T = a.star(symplecticFrame(b, h));
    return join(T.slice(0, T.length / 2).map((x, i) => reduce(Q, x, T[T.length - 1 - i])));
  }
  function target(rank: number, minus: boolean) {
    const Q = table(2 * rank, (i, j) => Number(i < rank && i + j === 2 * rank - 1));
    if (minus) {
      Q[rank - 1][rank - 1] = 1;
      Q[rank][rank] = delta();
    }
    return Q;
  }
  return { local, join, target, trace };
}

/** Map the local vectors of a Witt basis to the ordered coordinate frame. */
export function wittChange(b: Field, pairs: readonly Plane[]) {
  const a = matrices(b);
  const columns = [...pairs.map((p) => p.x), ...pairs.map((p) => p.y).reverse()];
  return a.solve(a.star(columns)).inverse;
}

/** Check on basis vectors and on the polar pairing, which together
 * determine a quadratic form over a field of characteristic two. */
export function checkQuadratic(b: Field, g: Matrix, Q: Matrix, scale: number = 1) {
  const a = matrices(b);
  const h = table(g.length, (i, j) => b.add(Q[i][j], Q[j][i]));
  a.checkForm(g, h, scale);
  const image = a.times(a.star(g), a.times(Q, g));
  if (image.some((row, i) => row[i] !== b.mul(scale, Q[i][i]))) {
    throw new Error('Mismatched quadratic form on the coordinate vectors');
  }
  return h;
}
