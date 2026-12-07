// Explicit pinned Julia import; ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/deligne-lusztig-gl.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'deligne-lusztig-gl.json';
const url = new URL('../test/fixtures/oracles/deligne-lusztig-gl.json', import.meta.url);
const template = readFixture(key, url);
// Header and every source digest are checked separately from the coefficient records.
const header = lines.find((line) => line.startsWith('TSCHEVIE_DL_GL_SOURCE '));
assert(header !== undefined, 'Missing exact full GL class-function provenance');
assert.deepEqual(parseJson(header.slice('TSCHEVIE_DL_GL_SOURCE '.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
});
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_DL_GL '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_DL_GL '.length)));
assert.equal(cases.length, 7, 'Incomplete full GL class-function export');
const fixture = checkedFixture(key, { ...template, cases });
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact full GL class-function tables`);
