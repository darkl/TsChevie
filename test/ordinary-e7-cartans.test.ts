import { it, expect } from 'vitest';
import { fractions, inverse } from '../src/algebra/Matrix.js';
import { lie, span } from '../src/ordinary/representatives/minuscule/Lie.js';
import { coxeter, sectionChains } from '../src/ordinary/representatives/minuscule/Coxeter.js';
import { minuscule, section } from '../src/ordinary/representatives/minuscule/Module.js';
import {
  traces,
  parameters,
  scales,
} from '../src/ordinary/representatives/minuscule/Characters.js';
import { Rational } from '../src/algebra/Rational.js';
import { pairing } from '../src/rootdata/semisimple/geometric/TorsionCoordinates.js';
import { fields, type Field, splittingField } from '../src/ordinary/representatives/Field.js';
import { matrices, identity, table, type Matrix } from '../src/ordinary/representatives/Matrix.js';
const m = minuscule(7),
  x = m.dual[3].map((c) => c.div(4));
function fixture(q: number, e = 0) {
  const b = fields(q, false).base,
    scalar = new Rational(e, 2 * (q - 1)),
    turns = m.weights.map((w) => pairing(w, x).add(scalar)),
    t = { x, turns, scalar, twisted: false };
  const data = traces(m, b, t),
    digits = parameters(m, b, scalar, data),
    diagonal = scales(m, b, scalar),
    w = section(m, b, digits, diagonal),
    a = matrices(b);
  let k = 1n;
  while (k < 56) {
    k *= BigInt(b.data.characteristic);
  }
  let l = k;
  while (l % data.order !== 1n) {
    l += k;
  }
  const S = a.power(w, l),
    U = a.times(w, a.solve(S).inverse);
  return { w, b, S, U, t, digits, diagonal, order: data.order };
}

/** Read each simple coefficient on a length-two weight string in
 * the 56. Pairwise differences of the four highest weights are in
 * the root lattice and detect all four Lang classes. */
function recover(q: number, n: number, b: Field, S: Matrix, U: Matrix, u: Matrix) {
  const E = splittingField(b, 2),
    { simple, paths, image, highest } = sectionChains(m, b, E, S, U);
  const { product } = lie(E);
  const basis = span(
    E,
    identity(56).map((_, k) => simple.flatMap(({ X }) => X.map((r) => r[k]))),
  );
  const coefficients = simple.map((_, i) => {
    const { v } = highest.find((h) => h.weight[i] === 1)!;
    const y = basis.coordinates(simple.flatMap((_, j) => v.map((x) => x * Number(i === j))));
    function read(X: Matrix) {
      const z = product(X, y).map((t, j) => E.add(t, E.neg(y[j])));
      const j = v.findIndex((x) => x !== 0);
      const c = E.mul(z[j], E.inverse(v[j]));
      expect(z).toEqual(v.map((x) => E.mul(x, c)));
      return c;
    }
    return E.mul(read(u), E.inverse(read(U)));
  });
  const K = table(7, (i, j) => {
    if (i === j) {
      return 2;
    }
    return -Number(
      paths.some(
        (row) =>
          row.includes(i) && row.includes(j) && Math.abs(row.indexOf(i) - row.indexOf(j)) === 1,
      ),
    );
  });
  const D = inverse(fractions(K));
  const norm = highest.map(({ v, weight }) => {
    const i = v.findIndex((x) => x !== 0);
    return {
      c: D.map((r) => r.reduce((s, y, j) => s.add(y.mul(weight[j])), new Rational(0))),
      s: E.mul(product(S, v)[i], E.inverse(v[i])),
    };
  });
  const chars = new Set<number>();
  for (const a of norm) {
    for (const z of norm) {
      const c = a.c.map((x, i) => x.sub(z.c[i]));
      const value = coefficients.reduce(
        (r, x, i) => E.mul(r, E.pow(x, c[image[i]].mul(q).sub(c[i]).toBigInt())),
        1,
      );
      const scalar = E.mul(a.s, E.inverse(z.s));
      chars.add(scalar);
      expect(value).toBe(E.pow(scalar, n));
    }
  }
  expect(chars.size).toBe(4);
}

for (const q of [3, 5, 7, 9]) {
  for (const e of [0, 1]) {
    it(
      'recovers an A3+A1+A3 Cartan at ' + q + ' coset ' + e,
      () => {
        const { b, S, U, t } = fixture(q, e);
        const seen = new Set<string>();
        for (const exponent of [0, 1, 2, 3] as const) {
          const sets =
            e === 1
              ? []
              : [
                  [1, 4, 6],
                  [1, 2, 62 + m.datum.N],
                ];
          const relative = ((-1) ** (exponent + (q - 1) / 2)) as 1 | -1;
          const { unipotent, chart } = coxeter(m, b, t, S, U, {
            sets,
            omitA1: false,
            position: undefined,
            regular: false,
            exponent,
            relative,
            want: 1,
          });
          expect(chart.exponent).toBe(exponent);
          expect(matrices(b).times(unipotent, S)).toEqual(matrices(b).times(S, unipotent));
          recover(q, exponent, b, S, U, unipotent);
          seen.add(JSON.stringify(unipotent));
        }
        expect(seen.size).toBe(4);
      },
      120000,
    );
  }
}
