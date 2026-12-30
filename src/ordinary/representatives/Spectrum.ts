import { integerInverse } from '../../algebra/Matrix.js';
import type { Rational } from '../../algebra/Rational.js';
import { pairing } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Field, Fields } from './Field.js';
import type { Matrix } from './Matrix.js';
import type { NaturalModel } from './NaturalStrings.js';

/** Weyl closure of the simple roots, in fundamental weights. */
function roots(cartan: Matrix) {
  const list = cartan.map((_, i) => cartan.map((row) => row[i]));
  const seen = new Set(list.map((v) => v.join()));
  for (const w of list) {
    for (const [i, h] of w.entries()) {
      const x = w.map((c, j) => c - h * cartan[j][i]);
      if (!seen.has(x.join())) {
        list.push(x);
        seen.add(x.join());
      }
    }
  }
  return list;
}

/** The order of the finite Weyl action divides one of the element
 * orders in G2, F4 and the triality coset, hence is at most twelve. */
export function degree(x: readonly Rational[], q: number) {
  let exponent = 1n;
  for (let d = 1; d <= 12; d++) {
    exponent *= BigInt(q);
    if (x.every((v) => v.mul(exponent - 1n).denominator === 1n)) {
      return d;
    }
  }
  throw new RangeError('Unsupported Weyl return on the natural module');
}

/** Evaluate the elementary symmetric functions and the adjoint
 * character on the original point, before rational descent. */
export function spectralData(model: NaturalModel, x: readonly Rational[], tower: Fields) {
  const { weights, cartan } = model;
  const q = tower.base.size,
    d = degree(x, q),
    E = tower.over(d);
  const inverse = integerInverse(cartan);
  function at(w: readonly number[]) {
    const coefficients = inverse.map((row) => row.reduce((s, v, i) => s + v * w[i], 0));
    return E.at(pairing(coefficients, x));
  }
  const e = Array<number>(weights.length + 1).fill(0);
  e[0] = 1;
  for (const [i, w] of weights.entries()) {
    const v = at(w);
    for (let j = i + 1; j >= 1; j--) {
      e[j] = E.add(e[j], E.mul(v, e[j - 1]));
    }
  }
  let adjoint = 0;
  for (const w of roots(cartan)) {
    adjoint = E.add(adjoint, at(w));
  }
  for (let i = 0; i < cartan.length; i++) {
    adjoint = E.add(adjoint, 1);
  }
  if (e.some((t) => t >= q) || adjoint >= q) {
    throw new Error('Natural characters did not descend');
  }
  return { e, adjoint, period: E.size - 1 };
}

/** Upper Hessenberg similarity followed by the leading-minor
 * recurrence. No division by the coefficient index in bad primes. */
export function checkSpectrum(b: Field, g: Matrix, expected: readonly number[]) {
  const { add, mul, neg, inverse } = b;
  const h = g.map((r) => [...r]),
    n = h.length;
  for (let i = 1; i < n; i++) {
    const j = i - 1,
      k = h.findIndex((row, l) => l >= i && row[j] !== 0);
    if (k === -1) {
      continue;
    }
    if (k !== i) {
      [h[i], h[k]] = [h[k], h[i]];
      for (const row of h) {
        [row[i], row[k]] = [row[k], row[i]];
      }
    }
    for (let l = i + 1; l < n; l++) {
      if (h[l][j] === 0) {
        continue;
      }
      const t = mul(h[l][j], inverse(h[i][j]));
      h[l] = h[l].map((x, a) => add(x, neg(mul(t, h[i][a]))));
      for (const row of h) {
        row[i] = add(row[i], mul(t, row[l]));
      }
    }
  }
  const minors = [[1]];
  for (let i = 0; i < n; i++) {
    const p = [...minors[i], 0];
    let product = 1;
    for (let j = i; j >= 0; j--) {
      const v = mul(h[j][i], product);
      for (const [k, t] of minors[j].entries()) {
        p[k + i - j + 1] = add(p[k + i - j + 1], neg(mul(v, t)));
      }
      if (j > 0) {
        product = mul(product, h[j][j - 1]);
      }
    }
    minors.push(p);
  }
  for (const [i, x] of expected.entries()) {
    let coefficient = x;
    if (i % 2 === 1) {
      coefficient = neg(coefficient);
    }
    if (minors[n][i] !== coefficient) {
      throw new Error('The natural characteristic polynomial disagrees with the marked torus');
    }
  }
}
