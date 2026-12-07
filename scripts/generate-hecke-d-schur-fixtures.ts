// Explicit pinned Julia import. Ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';
import { verifySchurDInventory } from '../test/fixtures/verify-hecke-type-d-schur.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/hecke-type-d-schur.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'hecke-type-d-schur.json';
const url = new URL('../test/fixtures/oracles/hecke-type-d-schur.json', import.meta.url);
const template = readFixture(key, url);
const header = lines.find((line) => line.startsWith('TSCHEVIE_SCHUR_D_SOURCE '));
assert(header !== undefined, 'Missing exact Hecke Schur source provenance');
assert.deepEqual(parseJson(header.slice('TSCHEVIE_SCHUR_D_SOURCE '.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
  coefficientDependency: template.coefficientDependency,
});
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_SCHUR_D '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_SCHUR_D '.length)));
const fixture = checkedFixture(key, { ...template, cases });
verifySchurDInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact type-D Hecke Schur cases`);
