import { fields, type Field } from '../Field.js';
import { identity, equal, matrices, type Matrix } from '../Matrix.js';
import { arrows } from './Roots.js';
import type { Module } from './Module.js';
import { additiveTower } from '../f4/ArtinSchreier.js';

type Element = number[];
type Operator = Element[][];

/** Twist the rational origin by its own j-th power. Lift along
 * the root-height filtration. Each correction is additive on the
 * returning root spaces. Coordinates in the Artin–Schreier tower
 * remain small even when the extension has degree 32. */
export function lang(m: Module, entry: Field, q: number, u: Matrix, j: number) {
  const twisted = entry.size !== q;
  const b = fields(q, false).base;
  if (u.some((row) => row.some((t) => t >= q))) {
    throw new RangeError('The Lang origin must be defined over the split field');
  }
  const base = matrices(b);
  const target = base.power(u, BigInt(j));
  const unit = identity(u.length);
  let h = target,
    degree = 1;
  while (!equal(h, unit)) {
    if (degree >= u.length) {
      throw new Error('Expected a unipotent cocycle');
    }
    degree *= b.data.characteristic;
    h = base.power(h, BigInt(b.data.characteristic));
  }
  const { basis, times, solve } = additiveTower(b, degree);
  const { add, neg } = b;
  const roots = m.datum.roots.slice(0, m.datum.N);
  const edges = arrows(m);
  const vector = (x: number) => basis(0, x);
  const nonzero = (v: Element) => v.some((x) => x !== 0);
  const minus = (v: Element) => v.map(neg);
  const lift = (a: Matrix) => a.map((row) => row.map(vector));
  const cocycle = lift(unit);
  const word: { root: number; parameter: Element }[] = [];
  function plus(x: Element, y: Element) {
    return x.map((c, i) => add(c, y[i]));
  }
  function accumulate(x: Element, u: Element, y: Element) {
    if (!nonzero(y)) {
      return x;
    }
    return plus(x, times(u, y));
  }
  function move(a: Operator, r: number, left: Element, right: Element) {
    const L = [minus(left), left],
      R = [minus(right), right];
    for (const { high, low, sign } of edges[r]) {
      const i = Number(sign === 1);
      for (let k = 0; k < a.length; k++) {
        a[high][k] = accumulate(a[high][k], L[i], a[low][k]);
      }
    }
    for (const { high, low, sign } of edges[r]) {
      const v = R[Number(sign === 1)];
      for (const row of a) {
        row[low] = accumulate(row[low], v, row[high]);
      }
    }
  }
  function next(r: number) {
    const { high, low, sign } = edges[r][0];
    let v = plus(vector(target[high][low]), minus(cocycle[high][low]));
    if (sign < 0) {
      v = minus(v);
    }
    if (nonzero(v)) {
      const parameter = solve(v);
      // h -> h x replaces h^-1 F(h) by x^-1 h^-1 F(h) F(x).
      move(cocycle, r, minus(parameter), plus(parameter, v));
      word.push({ root: r, parameter });
    }
  }
  for (const [r, alpha] of roots.entries()) {
    if (!twisted) {
      next(r);
      continue;
    }
    // The E6 graph involution is admissible. The two roots
    // in a nontrivial orbit commute, so handle them together.
    const other = m.graph.map((i) => alpha[i]).join();
    const s = roots.findIndex((v) => v.join() === other);
    if (s < r) {
      continue;
    }
    next(r);
    if (s !== r) {
      next(s);
    }
  }
  function descend(a: Operator) {
    return a.map((row) =>
      row.map((v) => {
        if (nonzero(v.slice(1))) {
          throw new Error('The twisted word did not descend');
        }
        return v[0];
      }),
    );
  }
  if (!equal(descend(cocycle), target)) {
    throw new Error('Incorrect rational component cocycle');
  }
  const matrix = lift(u);
  for (const { root, parameter } of word.slice().reverse()) {
    move(matrix, root, parameter, minus(parameter));
  }
  return { matrix: descend(matrix), descent: { field: b.data, degree, power: j, word } };
}
