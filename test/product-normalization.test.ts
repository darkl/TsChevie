import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { directFactors } from '../src/rootdata/DirectFactors.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import type { Matrix } from '../src/algebra/Matrix.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyProductCase } from './fixtures/verify-products.ts';
import { verifyProductLeviCase } from './fixtures/verify-product-levi.ts';

const tables = readFixture(
  'products.json',
  new URL('./fixtures/oracles/products.json', import.meta.url),
);
const maps = readFixture(
  'product-levi.json',
  new URL('./fixtures/oracles/product-levi.json', import.meta.url),
);

it('pins exact SO4 x SL2 table and Levi reference cases', () => {
  expect(
    tables.cases.filter((c) => c.factors[0].family === 'so').map((c) => c.characteristic),
  ).toEqual([3, 2]);
  expect(maps.cases.filter((c) => c.name.startsWith('so4-sl2-')).length).toBe(4);
});

for (const mode of ['ordinary', 'explicit'] as const) {
  for (const p of [2, 3]) {
    it(`${mode} SO4 x SL2 p=${p} matches complete labeled exact tables in both column bases`, () => {
      const entry = tables.cases.find(
        (c) => c.factors[0].family === 'so' && c.characteristic === p,
      );
      expect(entry).toBeDefined();
      if (entry === undefined) {
        throw new Error('Missing SO4 x SL2 table oracle');
      }
      verifyProductCase(api, entry, mode);
    });
  }
  for (const name of [
    'so4-sl2-standard',
    'so4-sl2-full',
    'so4-sl2-tori',
    'so4-sl2-rational',
    'u3-gl2-standard',
  ]) {
    for (const direction of ['induction', 'restriction'] as const) {
      it(`${mode} ${name} exact ${direction} preserves the embedded Levi and Frobenius`, () => {
        const entry = maps.cases.find((c) => c.name === name);
        expect(entry).toBeDefined();
        if (entry === undefined) {
          throw new Error('Missing product Levi oracle');
        }
        verifyProductLeviCase(api, entry, direction, mode);
      });
    }
  }
}

it('keeps the coupled SO4 lattice together under integral basis transport and interleaved roots', () => {
  const G = api.rootdatum('so', 4).product(api.rootdatum('sl', 2));
  const B: Matrix = [
    [1, 0, 1],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const inv: Matrix = integerInverse(B);
  const roots = multiply(G.simpleroots, inv);
  const coroots = multiply(G.simplecoroots, transpose(B));
  const order = [0, 2, 1];
  const changed = new api.RootDatum(
    order.map((i) => roots[i]),
    order.map((i) => coroots[i]),
  );
  const factors = directFactors(changed);
  expect(factors.map((f) => f.rootIndices)).toEqual([[0, 2], [1]]);
  expect(
    factors.map((f) => ('W' in f.input ? f.input.W : f.input).rootLattice.quotient.torsion),
  ).toEqual([[2n], [2n]]);
  const expected = api.greenTable(
    api.directProduct(api.rootdatum('so', 4), api.rootdatum('sl', 2)),
    { exact: true, fieldSize: 3 },
  );
  const actual = api.greenTable(changed, { exact: true, fieldSize: 3 });
  expect(actual.rowNames).toEqual(expected.rowNames);
  expect(actual.columnNames).toEqual(expected.columnNames);
  expect(actual.scalar.map((r) => r.map((p) => p.toCanonical(24)))).toEqual(
    expected.scalar.map((r) => r.map((p) => p.toCanonical(24))),
  );
});

it('groups multiple coupled factors and a reductive independent factor', () => {
  for (const tail of [api.rootdatum('sl', 2), api.rootdatum('csp', 4)]) {
    const so = api.rootdatum('so', 4);
    const ordinary = so.product(so).product(tail);
    const explicit = api.directProduct(so, so, tail);
    expect(directFactors(ordinary).map((f) => f.rootIndices)).toEqual([
      [0, 1],
      [2, 3],
      Array.from({ length: tail.semisimpleRank }, (_, i) => i + 4),
    ]);
    const left = api.unipotentValues(ordinary, { exact: true, fieldSize: 3 });
    const right = api.unipotentValues(explicit, { exact: true, fieldSize: 3 });
    expect(left.rowNames).toEqual(right.rowNames);
    expect(left.columnNames).toEqual(right.columnNames);
    expect(left.scalar.map((r) => r.map((p) => p.toCanonical(24)))).toEqual(
      right.scalar.map((r) => r.map((p) => p.toCanonical(24))),
    );
  }
});

it('retains uncertified coupled quotients inside a larger product as unsupported', () => {
  const coupled = new api.RootDatum(
    [
      [2, 0, -1],
      [0, 2, -1],
      [0, 0, 1],
    ],
    [
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 2],
    ],
  );
  const input = coupled.product(api.rootdatum('sl', 2));
  expect(() => api.unipotentClasses(input)).toThrow(/couples components/);
  expect(() => api.harishChandraInduction(input)).toThrow(/couples components/);
});

it('normalizes explicit ordinary Frobenius once and preserves root-fixed central action', () => {
  const so = api.rootdatum('so', 4).product(api.torus(1));
  const F: Matrix = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, -1],
  ];
  const input = api.directProduct(api.spets(so, F), api.rootdatum('sl', 2));
  const table = api.harishChandraInduction(input, [0, 2]);
  expect(table.group).toBe(input.W);
  expect(table.coset?.F).toEqual(input.pullback(1).map((row) => row.map(Number)));
  expect(table.levi.rank).toBe(4);
  expect(table.leviCoset?.F).toEqual(table.coset?.F);
  expect(api.harishChandraInduction(input, [0, 2])).toBe(table);
  expect(api.lusztigInduction(input, [0, 2]).scalar).toEqual(table.scalar);
});

it('keeps exceptional Frobenius isogenies outside the ordinary Levi boundary', () => {
  const input = api.directProduct(api.rootdatum('2F4'), api.rootdatum('sl', 2));
  expect(() => api.harishChandraInduction(input)).toThrow(/ordinary root-data Frobenius/);
  expect(() => api.lusztigInduction(input)).toThrow(/ordinary root-data Frobenius/);
});
