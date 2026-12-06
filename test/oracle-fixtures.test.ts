import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import type { BaselineCase } from './fixtures/verify.ts';
import { fixtureFiles, verifyFixtureCase, verifyFixtureInventory } from './fixtures/verify.ts';
for (const file of fixtureFiles) {
  const fixture = readFixture(file, new URL(`./fixtures/oracles/${file}`, import.meta.url));
  it(`${file}: complete case inventory`, () => verifyFixtureInventory(file, fixture));
  for (const expected of fixture.cases as BaselineCase[]) {
    it(`${file}: ${expected.family ?? 'G2'}${expected.dimension ?? ''} p=${expected.characteristic ?? 0} q=${expected.fieldSize} residue=${expected.qMod3 ?? ''}`, () => {
      verifyFixtureCase(api, fixture, expected);
    }, 600000);
  }
}
