import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { LaurentPolynomial as Poly, RationalLaurentPolynomial as Fraction } from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyTwistedDInventory, twistedDGroup } from './fixtures/verify-twisted-d-values.ts';

const fixture = readFixture(
  'twisted-d-values.json',
  new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
);
type Data = (typeof fixture.cases)[number];
const zero = new Poly([]);

// The stored Chevie.jl Green tables use v²=q and the (1,ζ₃) basis.
// Only the class cardinalities need denominators (at most two).
function polynomial(terms: Data['classSizes'][number], scale: bigint = 1n): Poly {
  let result = zero;
  for (const [e, x, y] of terms) {
    const [a, b = '1'] = x.split('/');
    if (y !== '0' || e % 2 !== 0 || scale % BigInt(b) !== 0n) {
      throw new Error('Unexpected Green coefficient');
    }
    result = result.add(new Poly([BigInt(a) * (scale / BigInt(b))], e / 2));
  }
  return result;
}

function factorial(n: number): bigint {
  let x = 1n;
  for (let j = 2; j <= n; j++) {
    x *= BigInt(j);
  }
  return x;
}

// An odd signed element already belongs to the other coset of D,
// so its class size is unchanged and its centralizer is halved.
function size(rank: number, cycles: number[][]): bigint {
  let order = 2n ** BigInt(rank) * factorial(rank);
  for (const parts of cycles) {
    for (const k of new Set(parts)) {
      const m = parts.filter((x) => x === k).length;
      order /= BigInt(2 * k) ** BigInt(m) * factorial(m);
    }
  }
  return order;
}

function checkSeries(c: Data, index: number) {
  const s = c.springerSeries[index];
  const n = s.localSystems.length;
  const start = c.springerSeries.slice(0, index).reduce((r, x) => r + x.localSystems.length, 0);
  const order = 2n ** BigInt(s.relativeRank - Number(index === 0)) * factorial(s.relativeRank);
  const weights = c.rowBipartitions
    .slice(start, start + n)
    .map((pair) => size(s.relativeRank, pair));
  expect(weights.reduce((a, b) => a + b, 0n)).toBe(order);
  const shift = (c.rank - s.relativeRank) / 2;
  const columns = s.localSystems.map(([a, b]) =>
    c.localSystems.findIndex(([x, y]) => x === a && y === b),
  );
  const dims = s.localSystems.map(([a]) => c.geometricClasses[a].dimBu);
  const rows = c.localGreen
    .slice(start, start + n)
    .map((r) => columns.map((j) => polynomial(r[j]).shift(-shift)));
  // Strict triangularity in fibre dimension singles out χ_i(C)
  // at the top degree of column i. Project the literal source
  // polynomials against these characters using coset orthogonality.
  const characters = rows.map((r) => r.map((p, i) => p.coefficient(dims[i])));
  function project(source: Poly[][], i: number, j: number): Poly {
    let value = zero;
    for (const [k, row] of source.entries()) {
      value = value.add(row[j].mul(characters[k][i] * weights[k]));
    }
    return value.divExact(order).shift(-dims[i]);
  }
  const expected = s.localSystems.map((_, j) => dims.map((_, i) => project(rows, i, j)));
  // Independently project the rational-class table. Its coefficient
  // vectors give the X functions, so their pairing is omega directly.
  const rational = c.green
    .slice(start, start + n)
    .map((r) => r.map((x) => polynomial(x).shift(-shift)));
  const X = dims.map((_, i) => c.rationalClasses.map((_, j) => project(rational, i, j)));
  const Y = s.localSystems.map(([a, b]) =>
    c.rationalClasses.map(([x, y]) =>
      Poly.of(a === x ? c.geometricClasses[a].componentCharacters[b][y] : 0),
    ),
  );
  // L uses the relative Weyl order. The group mass has the
  // prime-to-p factor of ²D_n in place of that of B_s.
  let gamma = Poly.of(1);
  if (index !== 0) {
    gamma = api.q.pow(c.rank).add(1);
    for (let j = s.relativeRank + 1; j < c.rank; j++) {
      gamma = gamma.mul(api.q.pow(2 * j).sub(1));
    }
  }
  const sizes = c.classSizes.map((s) => polynomial(s, 2n));
  function pair(a: Poly[], b: Poly[]): Fraction {
    let twice = zero;
    for (const [j, x] of a.entries()) {
      if (!x.isZero && !b[j].isZero) {
        twice = twice.add(x.mul(b[j]).mul(sizes[j]));
      }
    }
    return new Fraction(twice.divExact(gamma), 2);
  }
  const g = twistedDGroup(api, c);
  const uc = api.unipotentClasses(g, 2);
  const t = api.iccTable(uc, index);
  expect(t.seriesCount).toBe(c.springerSeries.length);
  expect(t.localSystems).toEqual(s.localSystems);
  expect(t.dimBu).toEqual(dims);
  expect(t.levi).toEqual(s.levi.slice().sort((a, b) => a - b));
  expect(t.relativeRank).toBe(s.relativeRank);
  expect(t.relativeFrobenius).toEqual(
    index === 0 ? Array.from({ length: c.rank }, (_, i) => (i < 2 ? 1 - i : i)) : undefined,
  );
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const position = String(i) + ',' + j;
      expect(t.scalar[i][j].toString(), 'P ' + position).toBe(expected[i][j].toString());
      expect(pair(Y[i], Y[j]).equals(t.L[i][j]), 'L ' + position).toBe(true);
      expect(pair(X[i], X[j]).equals(t.omega[i][j]), 'omega ' + position).toBe(true);
    }
  }
}

it('checks the provenance of the characteristic-two Green sources', () =>
  verifyTwistedDInventory(fixture));
for (const c of fixture.cases.filter((x) => x.characteristic === 2 && x.family === 'so-')) {
  for (const [i, s] of c.springerSeries.entries()) {
    it(
      'projects the Chevie.jl ²D' +
        c.rank +
        ' Green table onto ICC series ' +
        i +
        ' of rank ' +
        s.relativeRank,
      () => checkSeries(c, i),
      20000,
    );
  }
}

it('retains both characteristic-two blocks through the central quotients and isogenies', () => {
  for (const dim of [8, 10, 12]) {
    const source = api.unipotentClasses(api.rootdatum('so-', dim), 2);
    for (const form of ['pso-', 'spin-', 'gpin-'] as const) {
      const g = api.rootdatum(form, dim);
      const uc = api.unipotentClasses(g, 2);
      for (const i of [0, 1]) {
        const t = api.iccTable(uc, i);
        const u = api.iccTable(source, i);
        expect(t.group).toBe(g.W);
        expect(t.coset).toBe(g);
        expect(t.rowNames).toEqual(u.rowNames);
        expect(t.columnNames).toEqual(u.columnNames);
        expect(t.localSystems).toEqual(u.localSystems);
        expect(t.centralCharacter.every((x) => x.exponent === 0)).toBe(true);
        for (const key of ['scalar', 'L', 'omega'] as const) {
          expect(t[key].map((r) => r.map(String))).toEqual(u[key].map((r) => r.map(String)));
        }
      }
    }
  }
}, 20000);
