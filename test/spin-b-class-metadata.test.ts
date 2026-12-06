import type { OracleFixtureMap } from './fixtures/OracleFixtureTypes.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as data from '../src/unipotent/classical/ClassicalBCData.js';
import * as weyl from '../src/unipotent/classical/characters/SignedCharacters.js';
import * as green from '../src/unipotent/green/SpringerGreen.js';
import * as icc from '../src/unipotent/classical/springer/SpinICC.js';
import { SpinUnipotentFamily } from '../src/unipotent/classical/isogeny/SpinProvider.js';
import {
  verifySpinBClassCase,
  verifySpinBClassInventory,
} from './fixtures/verify-spin-b-class-metadata.ts';

const fixture = readFixture('spin-b-class-metadata.json', new URL('./fixtures/oracles/spin-b-class-metadata.json', import.meta.url));

it('pins complete exact Spin B class and Springer metadata and separate source diagnostics', () =>
  verifySpinBClassInventory(fixture));

for (const entry of fixture.cases) {
  it(`${entry.family}${entry.dimension} p=${entry.characteristic}: exact Springer, closure and field labels`, () =>
    verifySpinBClassCase(api, entry));
}

it('reads high-rank Spin B metadata without constructing Weyl, Green, ICC or value tables', () => {
  const blocked = (): never => {
    throw new Error('Table construction blocked');
  };
  const boundaries = [
    vi.spyOn(data, 'classicalBCFamilyData').mockImplementation(blocked),
    vi.spyOn(weyl, 'signedCharacterData').mockImplementation(blocked),
    vi.spyOn(green, 'springerGreenBlock').mockImplementation(blocked),
    vi.spyOn(icc, 'spinICCSeries').mockImplementation(blocked),
    vi.spyOn(SpinUnipotentFamily.prototype, 'valueProvider').mockImplementation(blocked),
  ];
  try {
    const uc = api.unipotentClasses(api.rootdatum('spin', 25), 3);
    expect(uc.springerSeriesAt(3).length).toBeGreaterThan(2);
    expect(uc.springerSeriesAt(9)).toEqual(uc.springerSeries);
    expect(uc.closureCovers.length).toBe(uc.classes.length);
    const c = uc.classes.findIndex((entry) => entry.partition.join(',') === '9,7,5,3,1');
    expect(uc.classes[c].componentGroupOrder).toBe(32);
    expect(uc.classes[c].componentGroupCenterInvariantFactors).toEqual([2]);
    expect(uc.rationalClassesAt(3).filter(([i]) => i === c)).toHaveLength(17);
    expect(uc.rationalClassNamesAt(9)).toEqual(uc.rationalClassNames);
    expect(uc.springerSeries.flatMap((s) => s.localSystems)).toContainEqual([c, 16]);
    expect(uc.classes[c].componentCharacterNames![16]).toBe('z=-1');
    const allPairs = uc.springerSeries.flatMap((s) => s.localSystems);
    expect([...allPairs].sort(([c, a], [d, b]) => c - d || a - b)).toEqual(
      uc.classes.flatMap((support, i) => support.componentCharacterNames!.map((_, a) => [i, a])),
    );
    for (const boundary of boundaries) {
      expect(boundary).not.toHaveBeenCalled();
    }
  } finally {
    vi.restoreAllMocks();
  }
});

it('preserves the regular C2 class labels and the source A1 preferred character order', () => {
  const uc = api.unipotentClasses(api.rootdatum('spin', 5), 3);
  const regular = uc.classes.findIndex((c) => c.dimBu === 0);
  expect(uc.rationalClassNamesAt(3).slice(-2)).toEqual(['5(1)', '5(z)']);
  expect(uc.rationalClassesAt(9).slice(-2)).toEqual([
    [regular, 0],
    [regular, 1],
  ]);
  expect(uc.springerSeries[1]).toMatchObject({
    relativeCartan: [[2]],
    levi: [1],
    defect: 0,
    centralCharacter: [{ order: 2, exponent: 1 }],
    harishChandraSeries: null,
    localSystems: [
      [2, 1],
      [regular, 1],
    ],
  });
});

it('validates odd prime-power fields and preserves the characteristic-two provider', () => {
  const uc = api.unipotentClasses(api.rootdatum('spin', 9), 3);
  expect(() => uc.rationalClassesAt(6)).toThrow(RangeError);
  expect(() => uc.springerSeriesAt(5)).toThrow(RangeError);
  expect(() => api.unipotentClasses(api.rootdatum('spin', 9)).springerSeriesAt(4)).toThrow(
    /odd characteristic/,
  );
  const even = api.unipotentClasses(api.rootdatum('spin', 9), 2);
  expect(even.springerSeries.length).toBeGreaterThan(1);
  expect(even.classes.every((c) => c.componentClassNames !== undefined)).toBe(true);
});
