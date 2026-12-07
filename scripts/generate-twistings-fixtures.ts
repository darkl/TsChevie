// Explicit pinned Julia import; normal tests use the committed exact matrices.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import {
  checkedFixture,
  parseOracleHeader,
  parseOracleItem,
  readFixture,
} from '../test/fixtures/FixtureIO.ts';
import { verifyTwistingsInventory } from '../test/fixtures/verify-twistings.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/twistings.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'twistings.json';
const url = new URL('../test/fixtures/oracles/twistings.json', import.meta.url);
const template = readFixture(key, url);
const header = lines.find((line) => line.startsWith('TSCHEVIE_TWISTINGS_SOURCE '));
assert(header !== undefined, 'Missing native twistings provenance');
const source = parseOracleHeader(key, header.slice('TSCHEVIE_TWISTINGS_SOURCE '.length));
assert.equal(source.revision, template.source.revision);
assert.equal(source.schema, template.schema);
assert.deepEqual(source.sourceFiles, template.sourceFiles);
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_TWISTINGS '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_TWISTINGS '.length)));
assert.deepEqual(
  cases.map((c) => c.name),
  template.cases.map((c) => c.name),
);
const fixture = checkedFixture(key, { ...template, cases });
verifyTwistingsInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} native twistings cases and 53 complete rational forms`);
