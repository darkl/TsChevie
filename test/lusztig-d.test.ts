import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { verifyDLusztigCase, verifyDLusztigInventory } from './fixtures/verify-lusztig-d.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/lusztig-d.json', import.meta.url), 'utf8'),
);
it('pins complete exact D rational-Levi maps and actual Frobenius data', () =>
  verifyDLusztigInventory(fixture));
for (const c of fixture.cases) {
  it(
    `${c.family}${c.parameters} roots=${c.leviSimpleRoots} image=${c.signedImage} frame=${c.orientation}/${c.permutation ?? 'standard'}`,
    () => verifyDLusztigCase(api, c),
    30_000,
  );
}

it('agrees with Harish-Chandra maps on every checked standard split D Levi', () => {
  const hc = JSON.parse(
    readFileSync(new URL('./fixtures/oracles/harish-chandra-d.json', import.meta.url), 'utf8'),
  );
  for (const c of hc.cases) {
    const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    const actual = api.lusztigInduction(group, c.leviSimpleRoots);
    const expected = api.harishChandraInduction(group, c.leviSimpleRoots);
    expect(actual.scalar).toEqual(expected.scalar);
    expect(actual.rowNames).toEqual(expected.rowNames);
    expect(actual.columnNames).toEqual(expected.columnNames);
    expect(actual.degreeIndex.equals(expected.parabolicIndex)).toBe(true);
    expect(api.lusztigRestriction(group, c.leviSimpleRoots).scalar).toEqual(
      api.harishChandraRestriction(group, c.leviSimpleRoots).scalar,
    );
  }
}, 30_000);
