// Explicit pinned Julia import. Ordinary tests use committed exact coefficients.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { checkedFixture, parseOracleItem, readFixture } from '../test/fixtures/FixtureIO.ts';
import { verifyHeckeDInventory } from '../test/fixtures/verify-hecke-type-d-characters.ts';
import type { HeckeDOracleCase } from '../test/fixtures/verify-hecke-type-d-characters.ts';

/** Preserve the generic integral trace when the direct q=0 path loses the split correction. */
function constantTerm(terms: HeckeDOracleCase['values'][number][number]) {
  const result: HeckeDOracleCase['values'][number][number] = [];
  for (const [powers, coefficient] of terms) {
    assert(powers.length === 1 && powers[0] >= 0, 'Expected a polynomial in q');
    if (powers[0] === 0) {
      result.push([[], coefficient]);
    }
  }

  return result;
}

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/hecke-type-d-characters.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const key = 'hecke-type-d-characters.json';
const url = new URL('../test/fixtures/oracles/hecke-type-d-characters.json', import.meta.url);
const template = readFixture(key, url);
const header = lines.find((line) => line.startsWith('TSCHEVIE_HECKE_D_SOURCE '));
assert(header !== undefined, 'Missing exact Hecke character source provenance');
assert.deepEqual(parseJson(header.slice('TSCHEVIE_HECKE_D_SOURCE '.length)), {
  revision: template.source.revision,
  sourceFiles: template.sourceFiles,
  coefficientDependency: template.coefficientDependency,
});
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HECKE_D '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_HECKE_D '.length)));
const generic = cases.find((c) => c.name === 'D4-equal');
const zero = cases.find((c) => c.name === 'D4-zero');
assert(generic !== undefined && zero !== undefined);
assert.deepEqual(generic.variables, ['q']);
assert.deepEqual(zero.variables, []);
zero.nativeDirectValues = zero.values.map((row) =>
  row.map((terms) =>
    terms.map(([powers, coefficient]): [[], string] => {
      assert(powers.length === 0, 'Expected direct constant coefficients');
      return [[], coefficient];
    }),
  ),
);
zero.specializationOf = generic.name;
zero.values = generic.values.map((row) => row.map(constantTerm));
const fixture = checkedFixture(key, { ...template, cases });
verifyHeckeDInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact type-D Hecke character-table cases`);
