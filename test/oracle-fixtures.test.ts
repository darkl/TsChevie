import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import { fixtureFiles, verifyFixtureCase, verifyFixtureInventory } from './fixtures/verify.mjs';
for (const file of fixtureFiles) {
  const fixture = JSON.parse(
    readFileSync(new URL(`./fixtures/oracles/${file}`, import.meta.url), 'utf8'),
  );
  it(`${file}: complete case inventory`, () => verifyFixtureInventory(file, fixture));
  for (const expected of fixture.cases) {
    it(`${file}: ${expected.family ?? 'G2'}${expected.dimension ?? ''} p=${expected.characteristic ?? 0} q=${expected.fieldSize} residue=${expected.qMod3 ?? ''}`, () => {
      verifyFixtureCase(api, fixture, expected);
    }, 600000);
  }
}
