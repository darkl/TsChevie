import {requiredFixture} from './fixtures/FixtureIO.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFileSync } from 'node:fs';
import { verifySplitTypeACase } from './fixtures/verify-split-a-values.ts';
import { canonicalUnitaryPolynomial } from './fixtures/verify-unitary-values.ts';

const fixture = readFixture('split-a-center-values.json', new URL('./fixtures/oracles/split-a-center-values.json', import.meta.url));

it('splits the regular SL3(F7) class into three exact rational columns', () => {
  const group = api.rootdatum('sl', 3);
  const table = api.unipotentValues(group, 7);
  expect(table.columnNames).toEqual(['111', '21', '3(1)', '3(E3)', '3(E3^2)']);
  expect(table.classes).toEqual([
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
    [2, 2],
  ]);
  expect(table.cardClass).toEqual([1n, 2736n, 38304n, 38304n, 38304n]);
  expect(table.scalar).toEqual([
    [343n, 0n, 0n, 0n, 0n],
    [56n, 7n, 0n, 0n, 0n],
    [1n, 1n, 1n, 1n, 1n],
  ]);
  expect(table.cardClass.reduce((sum, size) => sum + size, 0n)).toBe(7n ** 6n);

  const green = api.greenTable(group, 7, { exact: true });
  expect(green.columnNames).toEqual(table.columnNames);
  expect(green.cardClass).toEqual(table.cardClass);
  expect(green.scalar).toHaveLength(5);
  expect(
    green.scalar.slice(0, 3).map((row) => row.slice(2).map((value) => value.a.toBigInt())),
  ).toEqual([
    [1n, 1n, 1n],
    [1n, 1n, 1n],
    [1n, 1n, 1n],
  ]);
});

it('compares the full SL3(F7) symbolic matrices in both column modes', () => {
  const entry = requiredFixture(fixture.cases.find(
    (record) => record.family === 'sl' && record.dimension === 3 && record.fieldBranch === 7,
  ));
  verifySplitTypeACase(api, entry, 'green');
  verifySplitTypeACase(api, entry, 'unipotent');
});

it('retains the A1 block in SL4/mu2 at q=5 and fuses only the regular class pairs', () => {
  const group = api.rootdatum('slmod', 4, 2);
  const table = api.unipotentValues(group, 5);
  const multiplicities = table.uc.classes.map(
    (_, c) => table.classes.filter(([support]) => support === c).length,
  );
  expect(multiplicities).toEqual([1, 1, 2, 1, 2]);
  const green = api.greenTable(group, 5);
  expect(green.rowNames.slice(5)).toEqual(['order2^1:11', 'order2^1:2']);
  expect(green.scalar.slice(5)).toEqual([
    [0n, 0n, 150n, -150n, 0n, 5n, -5n],
    [0n, 0n, -100n, 100n, 0n, 5n, -5n],
  ]);
  const simplyConnected = api.unipotentValues(api.rootdatum('sl', 4), 5);
  const fibers = table.classes.map(([c, a]) =>
    simplyConnected.classes.flatMap(([support, b], j) => {
      if (support === c && b % multiplicities[c] === a) {
        return [j];
      }

      return [];
    }),
  );
  expect(fibers.map((fiber) => fiber.length)).toEqual([1, 1, 1, 1, 1, 2, 2]);

  for (const [j, fiber] of fibers.entries()) {
    expect(
      fiber.map((k) => simplyConnected.cardClass[k]).reduce((sum, size) => sum + size, 0n),
    ).toBe(table.cardClass[j]);
    for (const k of fiber) {
      expect(simplyConnected.scalar.map((row) => row[k])).toEqual(
        table.scalar.map((row) => row[j]),
      );
    }
  }

  const entry = requiredFixture(fixture.cases.find(
    (record) => record.family === 'slmod' && record.dimension === 4 && record.fieldBranch === 5,
  ));
  verifySplitTypeACase(api, entry, 'green');
  verifySplitTypeACase(api, entry, 'unipotent');
});

it('keeps the prime-to-p geometric center and selects q-1 rational descent', () => {
  const group = api.rootdatum('sl', 6);
  const counts = [];

  for (const q of [2, 3, 4, 5, 7]) {
    const table = api.unipotentValues(group, q);
    counts.push(table.columnNames.length);
  }

  expect(counts).toEqual([11, 14, 15, 14, 20]);
  const characteristicTwo = api.unipotentClasses(group, 2);
  const characteristicThree = api.unipotentClasses(group, 3);
  expect(characteristicTwo.classes.at(-1)?.componentGroupOrder).toBe(3);
  expect(characteristicThree.classes.at(-1)?.componentGroupOrder).toBe(2);
  expect(api.unipotentValues(characteristicTwo, 2).columnNames).toHaveLength(11);
  expect(api.unipotentValues(characteristicTwo, 4).columnNames).toHaveLength(15);
  expect(api.unipotentValues(characteristicThree, 3).columnNames).toHaveLength(14);
  expect(api.unipotentValues(group, 3).uc.characteristic).toBe(3);
  expect(
    api.unipotentValues(api.rootdatum('sl', 3), 3).uc.classes.at(-1)?.componentGroupOrder,
  ).toBe(1);
});

it('keeps symbolic field branches formal and checks exact scalar requirements', () => {
  const group = api.rootdatum('sl', 3);
  const table = api.greenTable(group, { exact: true, fieldSize: 7 });
  expect(table.fieldBranch).toBe(7n);
  expect(table.specialize(4).columnNames).toHaveLength(5);
  expect(() => table.specialize(2)).toThrow(/branch/);
  expect(() => api.greenTable(group, { fieldSize: 7 })).toThrow(/exact/);
  expect(() => api.greenTable(group, { squareRoots: true, fieldSize: 7 })).toThrow(/exact/);
  const generic = api.greenTable(group, { exact: true });
  const entry = requiredFixture(fixture.cases.find(
    (record) => record.family === 'sl' && record.dimension === 3 && record.fieldBranch === 7,
  ));
  expect(
    generic.scalar.map((row) => row.map((value) => canonicalUnitaryPolynomial(api, value, entry))),
  ).toEqual(entry.green);
  expect(generic.fieldBranch).toBeUndefined();
  expect(api.unipotentValues(group).specialize(7).columnNames).toHaveLength(5);
});

it('retains integral quotients, central tori and frozen labels after a paired basis change', () => {
  for (const group of [api.rootdatum('sl', 3), api.rootdatum('slmod', 4, 2)]) {
    const roots = group.simpleroots.map((row) =>
      row.map((value, j) => {
        if (j === 0) {
          return value + 2 * row[1];
        }

        return value;
      }),
    );
    const coroots = group.simplecoroots.map((row) =>
      row.map((value, j) => {
        if (j === 1) {
          return value - 2 * row[0];
        }

        return value;
      }),
    );
    const changed = new api.RootDatum(roots, coroots);
    const order = Number(group.rootLattice.quotient.torsion[0]);

    for (const input of [changed, group.product(api.torus(1))]) {
      const actual = api.greenTable(input, { exact: true, fieldSize: 7 });
      const expected = api.greenTable(group, { exact: true, fieldSize: 7 });
      expect(actual.uc.group).toBe(input);
      expect(actual.uc.classes.map((record) => record.componentGroupOrder)).toEqual(
        expected.uc.classes.map((record) => record.componentGroupOrder),
      );
      expect(actual.columnNames).toEqual(expected.columnNames);
      expect(actual.scalar.map((row) => row.map((value) => value.toCanonical(order)))).toEqual(
        expected.scalar.map((row) => row.map((value) => value.toCanonical(order))),
      );
      expect(actual.cardClass).toEqual(expected.cardClass);
      expect(api.unipotentValues(input, 7).scalar).toEqual(api.unipotentValues(group, 7).scalar);

      for (const value of [
        actual,
        actual.scalar,
        actual.scalar[0],
        actual.classes,
        actual.classes[0],
        actual.columnNames,
      ]) {
        expect(Object.isFrozen(value)).toBe(true);
      }
    }
  }
});
