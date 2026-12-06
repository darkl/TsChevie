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
  'Run scripts/oracles/split-so-four.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_SO4_SOURCE '));
assert(header !== undefined, 'Missing Julia SO4 provenance');
const key = 'split-so-four.json';
const source = parseOracleHeader(key, header.slice('TSCHEVIE_SO4_SOURCE '.length));
assert.equal(source.revision, forkRevision);
assert.equal(source.schema, 'chevie-split-so-four-v1');
const url = new URL('../test/fixtures/oracles/split-so-four.json', import.meta.url);
const template = readFixture(key, url);
assert.equal(template.source.revision, forkRevision);
assert.equal(template.source.url, forkUrl);
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_SO4 '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_SO4 '.length)));
assert.equal(cases.length, 24, 'Incomplete SO4 oracle export');
const controls = lines
  .filter((line) => line.startsWith('TSCHEVIE_SO4_CONTROL '))
  .map((line) => parseOracleItem(key, 'controls', line.slice('TSCHEVIE_SO4_CONTROL '.length)));
assert.equal(controls.length, 4, 'Incomplete Spin4/PSO4 control export');
const fixture = checkedFixture(key, {
  ...template,
  sourceFiles: source.sourceFiles,
  sourceOverlay: source.sourceOverlay,
  cases,
  controls,
});
const { cases: records, controls: controlRecords, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((record) => '    ' + JSON.stringify(record)).join(',\n') +
    '\n  ],\n  "controls": [\n' +
    controlRecords.map((record) => '    ' + JSON.stringify(record)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact SO4 cases`);
