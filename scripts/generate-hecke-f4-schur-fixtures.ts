// Explicit pinned Julia import. Ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';
import { verifyF4SchurInventory } from '../test/fixtures/verify-hecke-f4-schur.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/hecke-f4-schur.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'hecke-f4-schur.json';
const url = new URL('../test/fixtures/oracles/hecke-f4-schur.json', import.meta.url);
const template = readFixture(key, url);
const sourcePrefix = 'TSCHEVIE_SCHUR_F4_SOURCE ';
const modelPrefix = 'TSCHEVIE_SCHUR_F4_MODELS ';
const source = lines.find((line) => line.startsWith(sourcePrefix));
const models = lines.find((line) => line.startsWith(modelPrefix));
assert(source !== undefined && models !== undefined, 'Missing F4 Schur source or model metadata');
assert.deepEqual(parseJson(source.slice(sourcePrefix.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
  coefficientDependency: template.coefficientDependency,
});
assert.deepEqual(parseJson(models.slice(modelPrefix.length)), {
  models: template.models,
  rows: template.rows,
  rowParameters: template.rowParameters,
  rowLabels: template.rowLabels,
  cartan: template.cartan,
  groupDimensions: template.groupDimensions,
  groupSchurElements: template.groupSchurElements,
  order: template.order,
});
const prefix = 'TSCHEVIE_SCHUR_F4 ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem(key, 'cases', line.slice(prefix.length)));
const actual = checkedFixture(key, { ...template, cases });
verifyF4SchurInventory(actual);
const { cases: records, ...header } = actual;
await writeFile(
  url,
  JSON.stringify(header, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact F4 Schur vectors and three trace certificates`);
