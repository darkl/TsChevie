import { readFixture } from '../test/fixtures/FixtureIO.ts';
// Explicit independent recheck; the downloaded ordinary table remains outside Git.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as api from 'tschevie';
import { boundaryDigest, fixedOracle, titsOracle } from '../test/fixtures/ReeF4AtTwo.ts';
import { reeGAPCertificate, reeBoundaryTable } from './ree-f4-gap-control.ts';

const from = process.argv.indexOf('--from');
assert(from >= 0, 'Use --from with the pinned public CTblLib ctotwis1.tbl');
const fixture = readFixture(
  'ree-f4-values.json',
  new URL('../test/fixtures/oracles/ree-f4-values.json', import.meta.url),
);
const source = await readFile(process.argv[from + 1], 'utf8');
for (const [name, group, expected] of [
  ["2F4(2)'.2", 'full', fixedOracle],
  ["2F4(2)'", 'tits', titsOracle],
] as const) {
  const table = reeBoundaryTable(api, source, name);
  if (group === 'full') {
    assert.deepEqual(reeGAPCertificate(api, fixture, table), fixture.gapControl);
  }
  assert.deepEqual(table.centralizers.map(BigInt), expected.centralizers);
  assert.deepEqual(boundaryDigest(table.rows, group), expected.hashes);
}
console.log('Verified both Ree boundary tables, orthogonality, and the 399 unipotent restrictions');
