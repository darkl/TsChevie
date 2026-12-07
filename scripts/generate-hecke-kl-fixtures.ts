// Explicit pinned Julia import. Ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';
import { verifyKLInventory } from '../test/fixtures/verify-hecke-kl-basis.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/hecke-kl-basis.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'hecke-kl-basis.json';
const url = new URL('../test/fixtures/oracles/hecke-kl-basis.json', import.meta.url);
const template = readFixture(key, url);
const header = lines.find((line) => line.startsWith('TSCHEVIE_KL_SOURCE '));
assert(header !== undefined, 'Missing exact KL source provenance');
assert.deepEqual(parseJson(header.slice('TSCHEVIE_KL_SOURCE '.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
  coefficientDependency: template.coefficientDependency,
});
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_KL '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_KL '.length)));
const fixture = checkedFixture(key, { ...template, cases });
verifyKLInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact C-prime/bar oracle cases`);
