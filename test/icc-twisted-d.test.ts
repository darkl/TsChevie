import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyICCTwistedDInventory,
  verifyICCTwistedDSeries,
} from './fixtures/verify-icc-twisted-d.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/icc-twisted-d.json', import.meta.url), 'utf8'),
);

it(
  'pins preferred-extension ICC matrices and geometric twisted-Spin component pullbacks',
  () => verifyICCTwistedDInventory(fixture),
  60000,
);
for (const entry of fixture.cases) {
  for (const s of entry.series) {
    it(
      `${entry.family} 2D${entry.rank} p=${entry.characteristic} Q=${entry.constructorField} series ${s.series}: exact ICC coefficients and indices`,
      () => verifyICCTwistedDSeries(api, entry, s),
      60000,
    );
  }
}
