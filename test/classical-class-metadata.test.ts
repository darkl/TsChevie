import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyClassicalMetadataInventory,
  verifyClassicalMetadataCase,
} from './fixtures/verify-classical-metadata.ts';
const fixture = readFixture('classical-class-metadata.json', new URL('./fixtures/oracles/classical-class-metadata.json', import.meta.url));
it('retains the complete classical metadata oracle inventory', () =>
  verifyClassicalMetadataInventory(fixture));
for (const e of fixture.cases)
  it(`classical metadata ${e.family}${e.dimension} p=${e.characteristic}`, () =>
    verifyClassicalMetadataCase(api, e));
it('uses the same characteristic-two class metadata in value tables', () => {
  const uc = api.unipotentClasses(api.rootdatum('sp', 12), 2);
  expect(uc.classes.length).toBeGreaterThan(1);
  expect(uc.springerSeries.length).toBeGreaterThan(1);
  expect(api.greenTable(uc).uc).toBe(uc);
}, 120000);

it('retains epsilon multiplicities and separates classes with identical Jordan blocks', () => {
  const uc = api.unipotentClasses(api.rootdatum('psp', 12), 2);
  const marked = uc.classes.find((c) => c.name === '(222222)')!;
  expect(marked.epsilonZeroParts).toEqual([2, 2, 2]);
  expect(
    uc.classes.filter((c) => JSON.stringify(c.partition) === JSON.stringify(marked.partition))
      .length,
  ).toBeGreaterThan(1);
  expect(Object.isFrozen(marked.epsilonZeroParts)).toBe(true);
});
it('retains every component local system exactly once across Springer series', () => {
  for (const e of fixture.cases) {
    const uc = api.unipotentClasses(api.rootdatum(e.family, e.dimension), e.characteristic);
    const pairs = uc.springerSeries.flatMap((ss) => ss.localSystems.map((pair) => pair.join(':')));
    const all = uc.classes.flatMap((c, i) => c.componentCharacterNames!.map((_, j) => `${i}:${j}`));
    expect(pairs.sort()).toEqual(all.sort());
  }
});
it('gives an acyclic closure graph increasing geometric dimension', () => {
  for (const e of fixture.cases) {
    const uc = api.unipotentClasses(api.rootdatum(e.family, e.dimension), e.characteristic);
    for (const [i, covers] of uc.closureCovers.entries())
      for (const j of covers)
        expect(uc.classes[j].dimension).toBeGreaterThan(uc.classes[i].dimension);
  }
});
it('makes unavailable family metadata explicit', () => {
  const split = api.unipotentClasses(api.rootdatum('gl', 3));
  expect(split.springerSeries[0].localSystems).toHaveLength(3);
  expect(split.closureCovers).toEqual([[1], [2], []]);

  for (const g of [api.rootdatum('G2')]) {
    const uc = api.unipotentClasses(g);
    expect(() => uc.springerSeries).toThrow(/Springer metadata is not yet available/);
    expect(() => uc.closureCovers).toThrow(/Closure metadata is not yet available/);
  }
});
