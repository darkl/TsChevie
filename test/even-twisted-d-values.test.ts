import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyEvenTwistedDInventory,
  verifyEvenTwistedDCase,
} from './fixtures/verify-even-twisted-d-values.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/even-twisted-d-values.json', import.meta.url), 'utf8'),
);
const green = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url), 'utf8'),
);

it('reconstructs full even twisted-D tables from ordinary Green rows and published nonuniform formulas', () => {
  verifyEvenTwistedDInventory(fixture, green);
});

for (const entry of fixture.cases) {
  for (const control of entry.controls) {
    it(`${control.family}${control.dimension} p=2: exact unipotent values, labels and recomposition in both column modes`, () => {
      verifyEvenTwistedDCase(api, entry, green, control);
    });
  }
}
