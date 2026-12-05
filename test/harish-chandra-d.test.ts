import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyDHarishChandraCase,
  verifyDHarishChandraInventory,
} from './fixtures/verify-harish-chandra-d.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/harish-chandra-d.json', import.meta.url), 'utf8'),
);
it('pins exact D Harish-Chandra matrices and fork/degenerate conventions', () =>
  verifyDHarishChandraInventory(fixture));
for (const c of fixture.cases) {
  it(
    `${c.family}${c.parameters} orientation=${c.orientation} Levi=${c.leviSimpleRoots} frame=${c.permutation ?? 'standard'}`,
    () => verifyDHarishChandraCase(api, c),
    30_000,
  );
}
