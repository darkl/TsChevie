import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as factors from '../src/unipotent/type-a/TypeAFactorization.js';
import * as values from '../src/unipotent/type-a/TypeAValues.js';
import * as icc from '../src/unipotent/type-a/TypeAICC.js';
import {
  verifyUnitaryClassCase,
  verifyUnitaryClassInventory,
} from './fixtures/verify-unitary-class-metadata.ts';

const fixture = readFixture('unitary-class-metadata.json', new URL('./fixtures/oracles/unitary-class-metadata.json', import.meta.url));

it('pins complete exact unitary class and preferred relative-frame metadata', () =>
  verifyUnitaryClassInventory(fixture));

it('constructs unitary metadata directly from cyclic data with Green and ICC blocked', () => {
  const solve = vi.spyOn(factors, 'typeAFactorization').mockImplementation(() => {
    throw new Error('Factorization blocked');
  });
  const table = vi.spyOn(values, 'typeAValueData').mockImplementation(() => {
    throw new Error('Values blocked');
  });
  const transition = vi.spyOn(icc, 'typeAICCProvider').mockImplementation(() => {
    throw new Error('ICC blocked');
  });
  try {
    const uc = api.unipotentClasses(api.rootdatum('su', 12), 2);
    expect(uc.springerSeries.length).toBe(1);
    expect(uc.closureCovers.length).toBe(77);
    expect(uc.springerSeriesAt(2).length).toBe(3);
    expect(uc.springerSeriesAt(4).length).toBe(1);
    expect(solve).not.toHaveBeenCalled();
    expect(table).not.toHaveBeenCalled();
    expect(transition).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('distinguishes SU4(F5) stable character exponents from rational class powers', () => {
  const uc = api.unipotentClasses(api.rootdatum('su', 4), 5);
  expect(uc.classes[4].componentGroupOrder).toBe(4);
  expect(uc.springerSeriesAt(5)[1].localSystems).toContainEqual([4, 2]);
  expect(uc.rationalClassesAt(5).slice(-2)).toEqual([
    [4, 0],
    [4, 1],
  ]);
  expect(uc.rationalClassNamesAt(5).slice(-2)).toEqual(['4(11)', '4(2)']);
  expect(uc.springerSeriesAt(5)[0].relativeFrobenius).toEqual([2, 1, 0]);
  expect(uc.springerSeriesAt(5)[1].relativeFrobenius).toBeUndefined();
  const image = new Set(Array.from({ length: 4 }, (_, power) => (6 * power) % 4));
  expect(image.has(2)).toBe(true);
  expect(image.has(uc.rationalClassesAt(5).at(-1)![1])).toBe(false);
});

it('descends SU6 differently at q=5 and q=25 while retaining geometric C6', () => {
  const uc = api.unipotentClasses(api.rootdatum('su', 6), 5);
  expect(uc.classes[10].componentGroupOrder).toBe(6);
  expect(uc.springerSeries).toHaveLength(2);
  expect(uc.springerSeriesAt(5)).toHaveLength(6);
  expect(uc.springerSeriesAt(25)).toHaveLength(2);
  expect(uc.rationalClassesAt(5)).toHaveLength(20);
  expect(uc.rationalClassesAt(25)).toHaveLength(14);
  expect(uc.springerSeriesAt(25)[1].localSystems).toContainEqual([10, 3]);
  expect(uc.rationalClassesAt(25).slice(-2)).toEqual([
    [10, 0],
    [10, 1],
  ]);
  expect(uc.classes[10].componentGroupOrder).toBe(6);
});

it('removes defining-prime central factors before unitary descent', () => {
  const even = api.unipotentClasses(api.rootdatum('su', 6), 2);
  expect(even.classes[10].componentGroupOrder).toBe(3);
  expect(even.springerSeriesAt(2)).toHaveLength(3);
  expect(even.springerSeriesAt(4)).toHaveLength(1);
  const odd = api.unipotentClasses(api.rootdatum('su', 6), 3);
  expect(odd.classes[10].componentGroupOrder).toBe(2);
  expect(odd.springerSeriesAt(3)).toHaveLength(2);
  expect(() => odd.rationalClassesAt(5)).toThrow(RangeError);
  expect(() => even.rationalClassNamesAt(6)).toThrow(RangeError);
});

for (const entry of fixture.cases) {
  it(`${entry.family}${entry.parameters.join(',')} p=${entry.characteristic}: exact unitary Springer, closure and rational metadata`, () =>
    verifyUnitaryClassCase(api, entry));
}
