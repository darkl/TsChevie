// Explicit pinned Julia import. Ordinary tests read committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import {
  checkedFixture,
  parseOracleHeader,
  parseOracleItem,
  readFixture,
} from '../test/fixtures/FixtureIO.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/factor-cycle-levi.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_FACTOR_CYCLE_LEVI_SOURCE '));
assert(header !== undefined, 'Missing exact factor-cycle Levi provenance');
const key = 'factor-cycle-levi.json';
const source = parseOracleHeader(key, header.slice('TSCHEVIE_FACTOR_CYCLE_LEVI_SOURCE '.length));
assert.equal(source.revision, forkRevision);
assert.equal(source.schema, 'chevie-factor-cycle-levi-v1');
const url = new URL('../test/fixtures/oracles/factor-cycle-levi.json', import.meta.url);
const template = readFixture(key, url);
assert.equal(template.source.revision, forkRevision);
assert.equal(template.source.url, forkUrl);
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_FACTOR_CYCLE_LEVI '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_FACTOR_CYCLE_LEVI '.length)));
assert.equal(cases.length, 39, 'Incomplete factor-cycle Levi export');
const fixture = checkedFixture(key, { ...template, sourceFiles: source.sourceFiles, cases });
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact factor-cycle Levi maps`);
