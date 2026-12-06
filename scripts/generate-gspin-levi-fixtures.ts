// Explicit pinned Julia import. Ordinary tests read committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import {
  checkedFixture,
  parseOracleHeader,
  parseOracleItem,
  readFixture,
} from '../test/fixtures/FixtureIO.ts';
import { isJsonObject, parseJson } from '../test/fixtures/JsonValues.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/gspin-levi.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_GSPIN_LEVI_SOURCE '));
assert(header !== undefined, 'Missing exact GSpin/gpin Levi provenance');
const text = header.slice('TSCHEVIE_GSPIN_LEVI_SOURCE '.length);
const key = 'gspin-levi.json';
const source = parseOracleHeader(key, text);
const native = parseJson(text);
assert(isJsonObject(native) && native.nativeGSpinConstructor === false);
assert.equal(source.revision, forkRevision);
assert.equal(source.schema, 'chevie-gspin-levi-v1');
const url = new URL('../test/fixtures/oracles/gspin-levi.json', import.meta.url);
const template = readFixture(key, url);
assert.equal(template.source.revision, forkRevision);
assert.equal(template.source.url, forkUrl);
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_GSPIN_LEVI '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_GSPIN_LEVI '.length)));
assert.equal(cases.length, 39, 'Incomplete GSpin/gpin Levi export');
const fixture = checkedFixture(key, { ...template, sourceFiles: source.sourceFiles, cases });
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} exact native GSpin/gpin Levi maps and quotient controls`);
