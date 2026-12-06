import { readFixture } from './fixtures/FixtureIO.ts';
// Complete exact MIT Chevie.jl oracles; see the fixture source and generator metadata.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { verifyRankOneCase, verifyRankOneInventory } from './fixtures/verify-rank-one-values.ts';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';

const fixture = readFixture('rank-one-values.json', new URL('./fixtures/oracles/rank-one-values.json', import.meta.url));

it('pins the complete rank-one form and field inventory', () => verifyRankOneInventory(fixture));

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${entry.family}2 p=${entry.characteristic} ${kind}: complete exact tables and labels`, () => {
      verifyRankOneCase(api, entry, kind);
    });
  }
}

it('records the source labels, cuspidal half-power and both column modes before adaptation', () => {
  const sp = fixture.cases[0];
  expect(sp.sourceGreenClassNames).toEqual([['11', '2'], ['']]);
  expect(sp.greenRowNames).toEqual(['11', '2', 'cuspidal']);
  expect(sp.greenPartitions).toEqual([[1, 1], [2], []]);
  expect(sp.unipotentRowNames).toEqual(['11', '2']);
  expect(sp.columnNames).toEqual(['11', '2(11)', '2(2)']);
  expect(sp.localSystemNames).toEqual(['11^(Id)', '2^(11)', '2^(2)']);
  expect(sp.green[2]).toEqual([[], [[1, '1', '0']], [[1, '-1', '0']]]);
  expect(sp.localGreen[2]).toEqual([[], [[1, '1', '0']], []]);
  for (const rows of [sp.unipotent, sp.localUnipotent]) {
    expect(rows.flat(2).every(([exponent]) => exponent % 2 === 0)).toBe(true);
  }
});

it('checks each rank-one isomorphism and the regular-class fusion symbolically', () => {
  for (const [left, right] of [
    [0, 3],
    [6, 9],
    [12, 15],
  ] as const) {
    for (const key of [
      'green',
      'unipotent',
      'localGreen',
      'localUnipotent',
      'columnNames',
      'classSizes',
    ] as const) {
      expect(fixture.cases[left][key]).toEqual(fixture.cases[right][key]);
    }
  }
  const sp = fixture.cases[0];
  for (const control of [fixture.cases[6], fixture.cases[12]]) {
    expect(control.columnNames).toEqual(['11', '2']);
    expect(sp.unipotent).toEqual(control.unipotent.map((row) => [row[0], row[1], row[1]]));
    expect(canonicalHalfPolynomial([...sp.classSizes[1], ...sp.classSizes[2]])).toEqual(
      control.classSizes[1],
    );
  }
  // CSp2 and GL2 have different integral ambient bases despite equal value tables.
  expect(fixture.cases[12].simpleRoots).not.toEqual(fixture.cases[15].simpleRoots);
});

it('selects the rank-one value capability from integral root data and retains class-only behavior', () => {
  const sl = api.rootdatum('sl', 2);
  const expected = api.unipotentValues(sl, 3);
  for (const group of [
    api.rootdatum('sp', 2),
    api.derived_datum(api.rootdatum('gl', 2)),
    sl.product(api.torus(1)),
  ]) {
    const table = api.unipotentValues(group, 3);
    expect(table.scalar).toEqual(expected.scalar);
    expect(table.columnNames).toEqual(expected.columnNames);
    expect(table.cardClass.reduce((sum, size) => sum + size, 0n)).toBe(9n);
  }
  expect(api.unipotentClasses(sl, 3).springerSeries.map((s) => s.localSystems)).toEqual([
    [
      [0, 0],
      [1, 1],
    ],
    [[1, 0]],
  ]);
  const sl3 = api.unipotentValues(api.rootdatum('sl', 3), 3);
  expect(sl3.columnNames).toEqual(['111', '21', '3']);
  expect(sl3.uc.classes.at(-1)?.componentGroupOrder).toBe(1);
  expect(sl3.cardClass.reduce((sum, size) => sum + size, 0n)).toBe(3n ** 6n);
});

it('keeps rational callers and characteristic restrictions explicit at rank one', () => {
  const sl = api.rootdatum('sl', 2);
  expect(() => api.greenTable(sl)).toThrow(/squareRoots/);
  expect(() => api.cyclotomicGreenTable(sl)).toThrow(/squareRoots/);
  expect(
    api
      .unipotentValues(sl)
      .scalar.every((row) => row.every((value) => value instanceof api.LaurentPolynomial)),
  ).toBe(true);
  expect(api.greenTable(sl, 9, { squareRoots: true }).scalar[2][1].toBigInt()).toBe(3n);
  expect(
    api.cyclotomicUnipotentValues(sl, 3).scalar.map((row) => row.map((x) => x.toBigInt())),
  ).toEqual(api.unipotentValues(sl, 3).scalar);
  for (const input of [sl, api.unipotentClasses(sl, 2)]) {
    expect(api.greenTable(input, 4, { squareRoots: true }).columnNames).toEqual(['11', '2']);
    expect(api.unipotentValues(input, 4).scalar).toEqual([
      [4n, 0n],
      [1n, 1n],
    ]);
  }
  expect(() => api.greenTable(api.unipotentClasses(sl, 3), 5, { squareRoots: true })).toThrow(
    /characteristic/,
  );
});
