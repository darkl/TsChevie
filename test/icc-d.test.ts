import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import { verifyICCDInventory, verifyICCDSeries } from './fixtures/verify-icc-d.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/icc-d.json', import.meta.url), 'utf8'),
);
it('pins exact split-D ICC matrices, geometric pullbacks and literal source diagnostics', () =>
  verifyICCDInventory(fixture));
for (const entry of fixture.cases) {
  for (const s of entry.series) {
    it(
      `${entry.family} D${entry.rank} orientation=${entry.orientation} p=${entry.characteristic} Q=${entry.constructorField} series ${s.series}: full exact ICC matrices and indexing`,
      () => verifyICCDSeries(api, entry, s),
      60000,
    );
  }
}
