import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifySplitTypeAInventory,
  verifySplitTypeACase,
} from './fixtures/verify-split-a-values.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/split-a-center-values.json', import.meta.url), 'utf8'),
);

it('pins exact split type-A cyclic-center matrices, field branches and literal labels', () => {
  verifySplitTypeAInventory(fixture);
});

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${entry.family}${entry.dimension} index=${entry.quotient} p=${entry.characteristic} q-branch=${entry.fieldBranch}: full exact ${kind} coefficients in both column modes`, () => {
      verifySplitTypeACase(api, entry, kind);
    }, 600000);
  }
}
