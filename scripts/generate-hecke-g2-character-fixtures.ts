// Explicit pinned Julia import. Ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';
import { verifyHeckeG2Inventory } from '../test/fixtures/verify-hecke-g2-characters.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/hecke-g2-characters.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'hecke-g2-characters.json';
const url = new URL('../test/fixtures/oracles/hecke-g2-characters.json', import.meta.url);
const template = readFixture(key, url);
const prefix = 'TSCHEVIE_HECKE_G2_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
assert(header !== undefined, 'Missing exact G2 character source provenance');
assert.deepEqual(parseJson(header.slice(prefix.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
  coefficientDependency: template.coefficientDependency,
});
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HECKE_G2 '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_HECKE_G2 '.length)));
const fixture = checkedFixture(key, { ...template, cases });
verifyHeckeG2Inventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact G2 Hecke character-table cases`);
