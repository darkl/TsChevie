import { expect, it } from 'vitest';
import { IntegerLattice } from '../src/algebra/IntegerLattice.js';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { datumOf } from './fixtures/FixtureTypes.ts';
import { verifySpinCase, verifySpinInventory } from './fixtures/verify-spin.ts';
import { forkRevision, forkUrl } from './fixtures/verify.ts';
const fixture = readFixture(
  'spin-class-records.json',
  new URL('./fixtures/oracles/spin-class-records.json', import.meta.url),
);
it('pins the exact geometric Spin and half-spin oracle inventory', () =>
  verifySpinInventory(fixture));
for (const e of fixture.cases) {
  it(`${e.family}${e.dimension} p=${e.characteristic}: checked geometric fields and closures`, () =>
    verifySpinCase(api, e));
}

it('retains cyclic order four on nonregular Spin10 supports as well as the regular class', () => {
  const classes = api.unipotentClasses(api.rootdatum('spin', 10), 3).classes;
  expect(
    classes.filter((c) => c.componentGroupInvariantFactors?.includes(4)).map((c) => c.partition),
  ).toEqual([
    [5, 2, 2, 1],
    [9, 1],
    [7, 3],
  ]);
});
it('distinguishes half-spin quotients through the actual paired lattice and very-even labels', () => {
  const g = api.rootdatum('halfspin', 12),
    a = api.unipotentClasses(g, 3);
  const shear = new api.RootDatum(
    g.simpleroots.map((r) => r.map((x, i) => (i === 1 ? x + r[0] : x))),
    g.simplecoroots.map((r) => r.map((x, i) => (i === 0 ? x - r[1] : x))),
  );
  expect(api.unipotentClasses(shear, 3).classes).toEqual(a.classes);
  const swap = <T>(rows: readonly T[]) => [rows[1], rows[0], ...rows.slice(2)];
  const other = new api.RootDatum(swap(g.simpleroots), swap(g.simplecoroots));
  const b = api.unipotentClasses(other, 3);
  for (let i = 0; i < a.classes.length; i++) {
    const c = a.classes[i];
    if (/[+-]$/.test(c.name)) {
      expect(c.componentGroupOrder).toBe(c.name.endsWith('+') ? 2 : 1);
      expect(b.classes[i].componentGroupOrder).toBe(c.name.endsWith('+') ? 1 : 2);
    } else {
      expect(b.classes[i]).toEqual(c);
    }
  }
  expect(Object.isFrozen(a.classes)).toBe(true);
  expect(Object.isFrozen(a.classes[0])).toBe(true);
  expect(Object.isFrozen(a.classes[0].componentGroupInvariantFactors)).toBe(true);
});
// This support check constructs exact public tables as well as reading metadata.
it('separates Spin and half-spin value support from public class-record metadata', () => {
  for (const name of ['spin', 'halfspin'] as const) {
    const uc = api.unipotentClasses(api.rootdatum(name, 12), 3);
    expect(uc.springerSeriesAt(3).length).toBeGreaterThan(1);
    expect(uc.rationalClassesAt(3).length).toBe(
      uc.rationalClassCounts(3).reduce((a, b) => a + b, 0),
    );
    expect(api.unipotentClasses(api.rootdatum(name, 12), 2).springerSeries.length).toBeGreaterThan(
      0,
    );
  }

  const halfspin = api.unipotentClasses(api.rootdatum('halfspin', 12), 3);

  expect(api.greenTable(halfspin, { exact: true }).scalar.length).toBeGreaterThan(0);
  expect(api.greenTable(halfspin, { squareRoots: true }).scalar.length).toBeGreaterThan(0);
  expect(api.unipotentValues(halfspin).scalar.length).toBeGreaterThan(0);
  expect(api.cyclotomicUnipotentValues(halfspin).scalar.length).toBeGreaterThan(0);

  const spinB = api.unipotentClasses(api.rootdatum('spin', 9), 3);
  expect(spinB.springerSeries).toHaveLength(3);
  expect(spinB.rationalClasses).toHaveLength(26);

  for (const [table, rows] of [
    [api.greenTable, 26],
    [api.unipotentValues, 25],
    [api.cyclotomicGreenTable, 26],
    [api.cyclotomicUnipotentValues, 25],
  ] as const) {
    const values = table(spinB);
    expect(values.uc).toBe(spinB);
    expect(values.scalar.length).toBe(rows);
    expect(values.columnNames.length).toBe(26);
  }

  expect(api.unipotentClasses(api.rootdatum('spin-', 12), 2).springerSeries.length).toBeGreaterThan(
    0,
  );
}, 30000);

const contrast = readFixture(
  'spin-field-contrast.json',
  new URL('./fixtures/oracles/spin-field-contrast.json', import.meta.url),
);
it('records actual regular Spin10/12/14 oracle groups and counts separately from independent expectations', () => {
  expect(contrast.status).toBe('reference-only');
  expect(contrast.source).toMatchObject({ revision: forkRevision, url: forkUrl, license: 'MIT' });
  expect(contrast.cases.map((c) => [c.dimension, c.family, c.fieldSize])).toEqual(
    [10, 12, 14].flatMap((n) => ['spin', 'spin-'].flatMap((f) => [3, 9].map((q) => [n, f, q]))),
  );
  for (const e of contrast.cases) {
    const input = api.rootdatum(e.family, e.dimension),
      g = datumOf(input);
    const i = e.classes.findIndex((c) => c.dimBu === 0),
      rank = e.dimension / 2;
    let expectedFactors;
    if (rank % 2) {
      expectedFactors = [4];
    } else {
      expectedFactors = [2, 2];
    }
    expect(g.rootLattice.quotient.torsion.map(Number)).toEqual(expectedFactors);
    expect(
      api.unipotentClasses(input, 3).classes.find((c) => c.dimBu === 0)
        ?.componentGroupInvariantFactors,
    ).toEqual(expectedFactors);
    // Springer (1966), Thm 4.11 identifies the regular component with Z(G).
    // H^1(F,Z) has the order of X/(Q+(q*sigma-1)X); compute from the full integral F.
    const images = Array.from({ length: rank }, (_, j) => {
      const row = Array.from({ length: rank }, (_, k) => Number(k === j));
      let image;
      if (input instanceof api.RootDatumCoset) {
        image = input.actCharacter(row);
      } else {
        image = row;
      }
      return image.map((x: number, k: number) => e.fieldSize * x - row[k]);
    });
    const quotient = new IntegerLattice([...g.simpleroots, ...images], rank).quotient;
    const count = Number(quotient.torsion.reduce((a, b) => a * b, 1n));
    const expectedCounts = {
      spin10: [2, 4],
      'spin-10': [4, 2],
      spin12: [4, 4],
      'spin-12': [2, 2],
      spin14: [2, 4],
      'spin-14': [4, 2],
    };
    const expectedCount =
      expectedCounts[`${e.family}${e.dimension}` as keyof typeof expectedCounts][
        e.fieldSize === 3 ? 0 : 1
      ];
    expect(count).toBe(expectedCount);
    const actualReduced = e.family === 'spin-' && (rank % 2 === 0 || e.fieldSize === 9);
    expect(e.sourceComponents[i].invariantFactors).toEqual(actualReduced ? [2] : [2, 2]);
    expect(e.untwistedComponents[i].invariantFactors).toEqual([2, 2]);
    expect(e.rationalClassCounts[i]).toBe(actualReduced ? 2 : 4);
    expect(e.rationalClassCounts[i] === count).toBe(
      !(rank % 2 && e.family === 'spin' && e.fieldSize === 3),
    );
  }
});
// An orthogonal Clifford basis has e_i^2=1 and e_i e_j=-e_j e_i.
function product(a: number, b: number, n: number): readonly [number, number] {
  let sign = 1;
  for (let i = 0; i < n; i++) {
    if (a & (1 << i)) {
      for (let j = 0; j < i; j++) {
        if (b & (1 << j)) {
          sign = -sign;
        }
      }
    }
  }
  return [sign, a ^ b];
}
it('independently checks regular Spin12 and Spin14 central volumes in the Clifford algebra', () => {
  for (const n of [12, 14]) {
    const volume = (1 << n) - 1;
    expect(product(volume, volume, n)).toEqual([n === 12 ? 1 : -1, 0]);
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const even = (1 << i) | (1 << j);
        expect(product(volume, even, n)).toEqual(product(even, volume, n));
      }
    }
  }
});
