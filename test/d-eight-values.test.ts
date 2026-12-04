import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import { verifyClassicalP2Case } from './fixtures/verify-classical-p2-values.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/classical-d-eight-p2.json', import.meta.url), 'utf8'),
);
for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${entry.family}16 p=2 ${kind}: complete exact coefficients, labels and both column bases`, () => {
      verifyClassicalP2Case(api, entry, kind);
    }, 300000);
  }
}
