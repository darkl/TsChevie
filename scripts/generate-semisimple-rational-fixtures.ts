// Explicit pinned Julia import; ordinary tests use the committed exact matrices.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import {
  checkedFixture,
  parseOracleHeader,
  parseOracleItem,
  readFixture,
} from '../test/fixtures/FixtureIO.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/semisimple-rational.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'semisimple-rational.json';
const url = new URL('../test/fixtures/oracles/semisimple-rational.json', import.meta.url);
const template = readFixture(key, url);
const header = lines.find((line) => line.startsWith('TSCHEVIE_RATIONAL_SS_SOURCE '));
assert(header !== undefined, 'Missing exact rational-semisimple provenance');
const source = parseOracleHeader(key, header.slice('TSCHEVIE_RATIONAL_SS_SOURCE '.length));
assert.equal(source.revision, template.source.revision);
assert.equal(source.schema, template.schema);
assert.deepEqual(source.sourceFiles, template.sourceFiles);
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_RATIONAL_SS '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_RATIONAL_SS '.length)));
assert.deepEqual(
  cases.map((c) => c.name),
  template.cases.map((c) => c.name),
);
const fixture = checkedFixture(key, { ...template, cases });
await writeFile(url, JSON.stringify(fixture, null, 2) + '\n');
console.log(`Wrote ${cases.length} complete exact rational-semisimple cases`);
