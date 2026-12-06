import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import { verifyTrialityLusztigCase } from './fixtures/verify-lusztig-triality.mjs';
import { verifyTrialityA2LusztigInventory } from './fixtures/verify-lusztig-triality-a2.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/lusztig-triality-a2.json', import.meta.url), 'utf8'),
);

it('pins split and unitary A2 rational Levis in both triality orientations', () => {
  verifyTrialityA2LusztigInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.family} ${c.kind} orientation=${c.orientation} frame=${c.permutation ?? 'standard'}`, () => {
    verifyTrialityLusztigCase(api, c);
  });
}
