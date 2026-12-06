import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyTwistedDHCCase,
  verifyTwistedDHCInventory,
} from './fixtures/verify-harish-chandra-twisted-d.mjs';

const fixture = JSON.parse(
  readFileSync(
    new URL('./fixtures/oracles/harish-chandra-twisted-d.json', import.meta.url),
    'utf8',
  ),
);

it('pins swapped ends, fixed and mixed rational Levis through the first cuspidal series', () => {
  verifyTwistedDHCInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.family}${c.parameters[0]} roots=${c.leviSimpleRoots} variant=${c.variant} orientation=${c.orientation} frame=${c.permutation ?? 'standard'}`, () => {
    verifyTwistedDHCCase(api, c);
  });
}
