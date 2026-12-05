// Explicit independent recheck; the downloaded ordinary table remains outside Git.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as api from '../dist/index.js';
import { reeGAPCertificate } from './ree-f4-gap-control.mjs';

const from = process.argv.indexOf('--from');
assert(from >= 0, 'Use --from with the pinned public CTblLib ctotwis1.tbl');
const fixture = JSON.parse(
  await readFile(new URL('../test/fixtures/oracles/ree-f4-values.json', import.meta.url), 'utf8'),
);
const result = reeGAPCertificate(api, fixture, await readFile(process.argv[from + 1], 'utf8'));
assert.deepEqual(result, fixture.gapControl);
console.log(
  'GAP full-table orthogonality and all 399 Ree restrictions passed with the recorded common column alignment',
);
