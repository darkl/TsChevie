import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyGSpinLeviCase, verifyGSpinLeviInventory } from './fixtures/verify-gspin-levi.ts';

const fixture = readFixture(
  'gspin-levi.json',
  new URL('./fixtures/oracles/gspin-levi.json', import.meta.url),
);

it('pins distinct native GSpin/gpin lattices, rational Levis and exact references', () => {
  verifyGSpinLeviInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.family}${c.dimension} ${c.kind} I=${c.leviSimpleRoots} w=${c.twistWord} invert=${c.invertCenter}: exact map and central lattice`, () => {
    verifyGSpinLeviCase(api, c);
  });
}
