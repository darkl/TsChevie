// Explicit pinned Julia import. Routine tests replay committed exact coefficients.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import {
  checkedFixture,
  parseOracleHeader,
  parseOracleItem,
  readFixture,
} from '../test/fixtures/FixtureIO.ts';
import type { OracleFixtureMap } from '../test/fixtures/OracleFixtureTypes.ts';
import type { ICCReference } from '../test/fixtures/ICCReference.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

type PrincipalCase = OracleFixtureMap['principal-icc-higher.json']['cases'][number];

/** Common ICC fields after selecting the principal block from each family exporter. */
interface PrincipalProjection extends ICCReference {
  readonly kind: PrincipalCase['kind'];
  readonly constructorField: number;
  readonly seriesCount: number;
  readonly relativeFrobenius: readonly number[] | null;
  readonly centralCharacter: readonly { readonly order: number; readonly exponent: number }[];
}

/** Keep complete symbolic matrices and one supplemental exact specialization. */
function principalRecord(c: PrincipalCase): PrincipalProjection {
  return {
    kind: c.kind,
    family: c.family,
    parameters: c.parameters,
    characteristic: c.characteristic,
    constructorField: c.constructorField,
    rootRank: c.rootRank,
    simpleRoots: c.simpleRoots,
    simpleCoroots: c.simpleCoroots,
    F: c.F,
    classPartitions: c.classPartitions,
    series: c.series,
    seriesCount: c.seriesCount,
    relativeRank: c.relativeRank,
    relativeCartan: c.relativeCartan,
    relativeFrobenius: c.relativeFrobenius,
    levi: c.levi,
    localSystems: c.localSystems,
    dimBu: c.dimBu,
    blocks: c.blocks,
    rowNames: c.rowNames,
    columnNames: c.columnNames,
    centralCharacter: c.centralCharacter,
    geometricClasses: c.geometricClasses.map((cl) => ({
      partition: cl.partition,
      name: cl.name,
      dimension: cl.dimension,
      dimBu: cl.dimBu,
      componentGroupOrder: cl.componentGroupOrder,
    })),
    scalar: c.scalar,
    L: c.L,
    omega: c.omega,
    specializations: c.specializations.slice(0, 1),
  };
}

const from = process.argv.indexOf('--from');
assert(
  from >= 0 && process.argv.length === from + 2,
  'Run scripts/oracles/principal-icc-higher.jl explicitly, then supply --from <output>',
);
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_PRINCIPAL_ICC_SOURCE '));
assert(header !== undefined, 'Missing exact higher-rank principal ICC provenance');
const key = 'principal-icc-higher.json';
const source = parseOracleHeader(key, header.slice('TSCHEVIE_PRINCIPAL_ICC_SOURCE '.length));
assert.equal(source.revision, forkRevision);
assert.equal(source.schema, 'chevie-principal-icc-higher-v1');
const url = new URL('../test/fixtures/oracles/principal-icc-higher.json', import.meta.url);
const template = readFixture(key, url);
assert.equal(template.source.url, forkUrl);
assert.equal(template.source.revision, forkRevision);
assert.deepEqual(source.sourceFiles, template.sourceFiles, 'Use the documented reference build');
const patch = await readFile(
  new URL('./oracles/patches/chevie-jl-exact-x-table.patch', import.meta.url),
);
assert.equal(createHash('sha256').update(patch).digest('hex'), template.referenceBuild.patchSha256);
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_PRINCIPAL_ICC '))
  .map((line) => parseOracleItem(key, 'cases', line.slice('TSCHEVIE_PRINCIPAL_ICC '.length)))
  .map(principalRecord);
assert.equal(cases.length, 10, 'Keep the bounded ten-case comparison inventory');
assert(cases.every((c) => c.series === 0 && c.levi.length === 0));
const fixture = checkedFixture(key, { ...template, cases });
const { cases: records, ...metadata } = fixture;
await writeFile(
  url,
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    records.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${records.length} complete exact higher-rank principal ICC comparisons`);
