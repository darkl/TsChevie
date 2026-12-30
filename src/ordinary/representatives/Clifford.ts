import type { Field, Fields } from './Field.js';
import { identity, matrices, table, type Matrix } from './Matrix.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';

type Vector = readonly number[];

export function apply(b: Field, m: Matrix, x: Vector) {
  return m.map((row) => row.reduce((sum, y, i) => b.add(sum, b.mul(y, x[i])), 0));
}

/** Orthogonalize a standard vector frame by using e+f, e-f in each
 * hyperbolic plane. On the central line or anisotropic plane keep the
 * given coordinates. */
export function axes(b: Field, n: number, minus: boolean) {
  const m = Math.floor(n / 2) - Number(minus);
  const e = identity(n),
    axes: number[][] = [];
  for (let i = 0; i < m; i++) {
    const v = e[i],
      w = e[n - 1 - i];
    axes.push(
      v.map((x, j) => b.add(x, w[j])),
      v.map((x, j) => b.add(x, b.neg(w[j]))),
    );
  }
  return [...axes, ...e.slice(m, n - m)];
}

/** The marked half-turn on each forward weight lifts to i e∧f.
 * In the reflection basis the coefficient is -i/2, or -i/sqrt(d)
 * on the anisotropic plane with forward vector (1,1/sqrt(d)). */
export function volume(tower: Fields, n: number, minus: boolean) {
  const b = tower.base,
    E = tower.over(2);
  const i = E.at(turn('1/4'));
  let scalar = E.pow(E.mul(E.neg(i), E.inverse(2)), n / 2 - Number(minus));
  if (minus) {
    const root = E.pow(E.generator, (b.size + 1) / 2);
    scalar = E.mul(scalar, E.mul(E.neg(i), E.inverse(root)));
  }
  return { vectors: axes(b, n, minus), scalar };
}

/** The Pfaffian of the upper pairings is the scalar part of an even
 * vector product. The update is skew elimination on consecutive pairs. */
function pfaffian(b: Field, v: Matrix, pair: (x: Vector, y: Vector) => number) {
  const n = v.length;
  const h = table(n, (i, j) => {
    if (i < j) {
      return pair(v[i], v[j]);
    }
    if (i > j) {
      return b.neg(pair(v[i], v[j]));
    }
    return 0;
  });
  let p = 1;
  for (let i = 0; i < n; i += 2) {
    const j = i + 1,
      t = h[i].findIndex((x, k) => k >= j && x !== 0);
    if (t < 0) {
      throw new Error('Unexpected minus-one eigenvalue in the Cayley chart');
    }
    if (t !== j) {
      [h[j], h[t]] = [h[t], h[j]];
      for (const row of h) {
        [row[j], row[t]] = [row[t], row[j]];
      }
      p = b.neg(p);
    }
    p = b.mul(p, h[i][j]);
    const c = b.inverse(h[i][j]);
    for (let k = j + 1; k < n; k++) {
      for (let l = k + 1; l < n; l++) {
        const delta = b.add(b.mul(h[i][k], h[j][l]), b.neg(b.mul(h[i][l], h[j][k])));
        h[k][l] = b.add(h[k][l], b.neg(b.mul(c, delta)));
        h[l][k] = b.neg(h[k][l]);
      }
    }
  }
  return p;
}

export function reflections(b: Field, J: Matrix, minus: boolean) {
  const a = matrices(b),
    n = J.length;
  function pair(x: Vector, y: Vector) {
    let value = 0;
    for (let i = 0; i < n; i++) {
      if (x[i] === 0) {
        continue;
      }
      for (let j = 0; j < n; j++) {
        if (J[i][j] !== 0) {
          value = b.add(value, b.mul(x[i], b.mul(J[i][j], y[j])));
        }
      }
    }
    return value;
  }
  function reflection(v: Vector) {
    const t = b.neg(b.mul(2, b.inverse(pair(v, v)))),
      w = apply(b, J, v);
    return table(n, (i, j) => b.add(Number(i === j), b.mul(t, b.mul(v[i], w[j]))));
  }
  /** Reduce the isometry by fixing one orthogonal vector at a time.
   * At an isotropic difference use the sum followed by the axis. */
  function decompose(g: Matrix) {
    let h = g;
    const vectors: number[][] = [];
    function remove(v: number[]) {
      vectors.push(v);
      h = a.times(reflection(v), h);
    }
    for (const v of axes(b, n, minus)) {
      const w = apply(b, h, v);
      const u = w.map((x, i) => b.add(x, b.neg(v[i])));
      if (u.every((x) => x === 0)) {
        continue;
      }
      if (pair(u, u) !== 0) {
        remove(u);
      } else {
        remove(w.map((x, i) => b.add(x, v[i])));
        remove(v);
      }
    }
    if (vectors.length % 2 !== 0) {
      throw new Error('Expected a proper isometry');
    }
    return { vectors, scalar: pfaffian(b, vectors, pair) };
  }
  function project(vectors: Matrix, scalar: number) {
    let norm = b.mul(scalar, scalar);
    let image = identity(n);
    for (const v of vectors) {
      norm = b.mul(norm, pair(v, v));
      image = a.times(image, reflection(v));
    }
    return { norm, image };
  }
  /** The coefficient of 1 in an even product of vectors. */
  function scalarPart(vectors: Matrix) {
    return pfaffian(b, vectors, pair);
  }
  return { decompose, project, scalarPart };
}
