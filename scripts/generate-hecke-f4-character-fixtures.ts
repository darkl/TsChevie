// Explicit pinned Julia import; ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { isJsonObject, parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';
import { verifyHeckeF4Inventory } from '../test/fixtures/verify-hecke-f4-characters.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/hecke-f4-characters.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'hecke-f4-characters.json';
const url = new URL('../test/fixtures/oracles/hecke-f4-characters.json', import.meta.url);
const template = readFixture(key, url);
const source = lines.find((line) => line.startsWith('TSCHEVIE_HECKE_F4_SOURCE '));
const metadata = lines.find((line) => line.startsWith('TSCHEVIE_HECKE_F4_METADATA '));
assert(source !== undefined && metadata !== undefined, 'Missing exact F4 source or label metadata');
assert.deepEqual(parseJson(source.slice('TSCHEVIE_HECKE_F4_SOURCE '.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
  coefficientDependency: template.coefficientDependency,
});
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HECKE_F4 '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_HECKE_F4 '.length)));
const labels = parseJson(metadata.slice('TSCHEVIE_HECKE_F4_METADATA '.length));
assert(isJsonObject(labels), 'F4 label metadata must be a record');
assert.deepEqual(labels, {
  family: template.family,
  rank: template.rank,
  cartan: template.cartan,
  rowParameters: template.rowParameters,
  rowLabels: template.rowLabels,
  columnLabels: template.columnLabels,
  classOrders: template.classOrders,
  classWords: template.classWords,
  centralizers: template.centralizers,
  classSizes: template.classSizes,
  order: template.order,
  groupValues: template.groupValues,
});

const actual = checkedFixture(key, { ...template, ...labels, cases });
verifyHeckeF4Inventory(actual);
const { cases: records, ...header } = actual;
await writeFile(
  url,
  JSON.stringify(header, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete labeled F4 Hecke character tables`);
