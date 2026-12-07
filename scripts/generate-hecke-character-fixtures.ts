// Explicit pinned Julia import. Ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';
import { verifyHeckeAInventory } from '../test/fixtures/verify-hecke-type-a-characters.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/hecke-type-a-characters.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'hecke-type-a-characters.json';
const url = new URL('../test/fixtures/oracles/hecke-type-a-characters.json', import.meta.url);
const template = readFixture(key, url);
const header = lines.find((line) => line.startsWith('TSCHEVIE_HECKE_A_SOURCE '));
assert(header !== undefined, 'Missing exact Hecke character source provenance');
assert.deepEqual(parseJson(header.slice('TSCHEVIE_HECKE_A_SOURCE '.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
  coefficientDependency: template.coefficientDependency,
});
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HECKE_A '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_HECKE_A '.length)));
const fixture = checkedFixture(key, { ...template, cases });
verifyHeckeAInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact type-A Hecke character-table cases`);
