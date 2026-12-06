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
  'Run scripts/oracles/so-four-levi.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_SO4_LEVI_SOURCE '));
assert(header !== undefined, 'Missing exact SO4 Levi provenance');
const key = 'so-four-levi.json';
const source = parseOracleHeader(key, header.slice('TSCHEVIE_SO4_LEVI_SOURCE '.length));
assert.equal(source.revision, forkRevision);
assert.equal(source.schema, 'chevie-so-four-levi-v1');
const url = new URL('../test/fixtures/oracles/so-four-levi.json', import.meta.url);
const template = readFixture(key, url);
assert.equal(template.source.revision, forkRevision);
assert.equal(template.source.url, forkUrl);
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_SO4_LEVI '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_SO4_LEVI '.length)));
assert.equal(cases.length, 140, 'Incomplete SO4 Levi export');
const controls = lines
  .filter((line) => line.startsWith('TSCHEVIE_SO4_LEVI_CONTROL '))
  .map((line) => parseOracleItem(key, 'controls', line.slice('TSCHEVIE_SO4_LEVI_CONTROL '.length)));
assert.equal(controls.length, 24, 'Incomplete Spin4/PSO4 controls');
const fixture = checkedFixture(key, {
  ...template,
  sourceFiles: source.sourceFiles,
  cases,
  controls,
});
const { cases: records, controls: controlRecords, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ],\n  "controls": [\n' +
    controlRecords.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(
  `Wrote ${records.length} complete exact SO4 Levi maps and ${controlRecords.length} controls`,
);
