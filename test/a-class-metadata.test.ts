import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as factors from '../src/unipotent/type-a/TypeAFactorization.js';
import * as values from '../src/unipotent/type-a/TypeAValues.js';
import * as icc from '../src/unipotent/type-a/TypeAICC.js';
import { verifyAClassCase, verifyAClassInventory } from './fixtures/verify-a-class-metadata.ts';

const fixture = readFixture('split-a-class-metadata.json', new URL('./fixtures/oracles/split-a-class-metadata.json', import.meta.url));

it('pins exact split-A geometric and field-descent metadata from the reference', () =>
  verifyAClassInventory(fixture));

it('keeps split-A Springer, closure and rational queries independent of ICC and Green factors', () => {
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
    const uc = api.unipotentClasses(api.rootdatum('sl', 12), 2);
    expect(uc.springerSeries.length).toBe(3);
    expect(uc.closureCovers.length).toBe(77);
    expect(uc.rationalClassNamesAt(4).length).toBeGreaterThan(77);
    expect(uc.springerSeriesAt(2).length).toBe(1);
    expect(solve).not.toHaveBeenCalled();
    expect(table).not.toHaveBeenCalled();
    expect(transition).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('splits the regular SL3(F7) class into three labeled rational classes', () => {
  const uc = api.unipotentClasses(api.rootdatum('sl', 3), 7);
  expect(uc.rationalClassCounts(7)).toEqual([1, 1, 3]);
  expect(uc.rationalClassNamesAt(7)).toEqual(['111', '21', '3(1)', '3(E3)', '3(E3^2)']);
});

it('keeps geometric C4 character inflation distinct from rational generator powers over F3', () => {
  const uc = api.unipotentClasses(api.rootdatum('sl', 4), 3);
  expect(uc.classes[4].componentGroupOrder).toBe(4);
  expect(uc.springerSeriesAt(3)[1].localSystems).toContainEqual([4, 2]);
  expect(uc.rationalClassesAt(3).filter(([c]) => c === 4)).toEqual([
    [4, 0],
    [4, 1],
  ]);
  expect(uc.rationalClassNamesAt(3).slice(-2)).toEqual(['4(11)', '4(2)']);
  const identityCoset = [0, 2];
  const nonidentityCoset = [1, 3];
  expect(identityCoset).toContain(2);
  expect(nonidentityCoset).toContain(uc.rationalClassesAt(3).at(-1)![1]);
});

it('retains the intermediate SL4/mu2 nonprincipal A1 series and its two (2,2) classes', () => {
  const uc = api.unipotentClasses(api.rootdatum('slmod', 4, 2), 5);
  expect(uc.rationalClassCounts(5)).toEqual([1, 1, 2, 1, 2]);
  expect(uc.springerSeries[1].relativeCartan).toEqual([[2]]);
  expect(uc.springerSeries[1].localSystems).toEqual([
    [2, 0],
    [4, 0],
  ]);
});

it('validates prime-power fields for split and unitary class metadata', () => {
  const uc = api.unipotentClasses(api.rootdatum('sl', 4), 3);
  expect(() => uc.rationalClassesAt(6)).toThrow(RangeError);
  expect(() => uc.springerSeriesAt(5)).toThrow(RangeError);
  const unitary = api.unipotentClasses(api.rootdatum('su', 4), 3);
  expect(unitary.springerSeries).toHaveLength(2);
  expect(unitary.springerSeriesAt(3)).toHaveLength(4);
  expect(() => unitary.springerSeriesAt(5)).toThrow(RangeError);
});

for (const entry of fixture.cases) {
  it(`${entry.family}${entry.parameters.join(',')} p=${entry.characteristic}: exact class, Springer, closure and field metadata`, () =>
    verifyAClassCase(api, entry));
}
