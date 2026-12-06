import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyTrialityA2LusztigInventory } from './fixtures/verify-lusztig-triality-a2.ts';
import { verifyTrialityLusztigCase } from './fixtures/verify-lusztig-triality.ts';

const fixture = readFixture(
  'lusztig-triality-a2.json',
  new URL('./fixtures/oracles/lusztig-triality-a2.json', import.meta.url),
);

it('pins split and unitary A2 rational Levis in both triality orientations', () => {
  verifyTrialityA2LusztigInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.family} ${c.kind} orientation=${c.orientation} frame=${c.permutation ?? 'standard'}`, () => {
    verifyTrialityLusztigCase(api, c);
  });
}
