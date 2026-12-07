// Explicit pinned Julia import; ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/factor-cycle-tables.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'factor-cycle-tables.json';
const url = new URL('../test/fixtures/oracles/factor-cycle-tables.json', import.meta.url);
const template = readFixture(key, url);
// Header and every source digest are checked separately from the coefficient records.
const header = lines.find((line) => line.startsWith('TSCHEVIE_CYCLE_TABLES_SOURCE '));
assert(header !== undefined, 'Missing exact cyclic-factor provenance');
assert.deepEqual(parseJson(header.slice('TSCHEVIE_CYCLE_TABLES_SOURCE '.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
});
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_CYCLE_TABLES '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_CYCLE_TABLES '.length)));
assert.equal(cases.length, 8, 'Incomplete cyclic-factor export');
const fixture = checkedFixture(key, { ...template, cases });
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact cyclic-factor tables`);
