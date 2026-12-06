// Explicit pinned Julia stream import. Routine tests use the committed exact fixture.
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
  'Run scripts/oracles/torus-tables.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_TORUS_SOURCE '));
assert(header !== undefined, 'Missing Julia torus provenance');
const key = 'torus-tables.json';
const source = parseOracleHeader(key, header.slice('TSCHEVIE_TORUS_SOURCE '.length));
assert.equal(source.revision, forkRevision);
assert.equal(source.schema, 'chevie-torus-tables-v1');
const url = new URL('../test/fixtures/oracles/torus-tables.json', import.meta.url);
const template = readFixture(key, url);
assert.equal(template.source.revision, forkRevision);
assert.equal(template.source.url, forkUrl);
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_TORUS '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_TORUS '.length)));
assert.equal(cases.length, 24, 'Incomplete torus oracle export');
const fixture = checkedFixture(key, { ...template, sourceFiles: source.sourceFiles, cases });
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((record) => '    ' + JSON.stringify(record)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact torus cases`);
