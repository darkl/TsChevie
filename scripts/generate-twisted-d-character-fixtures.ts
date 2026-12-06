import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyTwistedDCharacterInventory } from '../test/fixtures/verify-twisted-d-characters.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';
const from = process.argv.indexOf('--from');
let output;

if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;

  if (!project) {
    throw new Error('Set CHEVIE_JULIA_PROJECT or use --from');
  }

  if (run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim() !== forkRevision) {
    throw new Error('Unexpected reference revision');
  }

  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/unipotent-characters-twisted-d.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_CHARACTERS_TD_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'unipotent-characters-twisted-d.json',
  header.slice(headerPrefix.length),
);

if (
  source?.revision !== forkRevision ||
  source?.schema !== 'chevie-unipotent-characters-twisted-d-v1'
) {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_CHARACTERS_TD ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) =>
    parseOracleItem('unipotent-characters-twisted-d.json', 'cases', line.slice(prefix.length)),
  );
const fixture = checkedFixture('unipotent-characters-twisted-d.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice: 'Copyright (c) 2025 Jean Michel and contributors. (C) Frank Luebeck 1994-2001.',
  },
  generator: 'scripts/oracles/unipotent-characters-twisted-d.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Exact order-two D labels, normalized actual two-row symbols of defect 2 modulo 4 and sourceAlmostSymbols retaining the oriented almost basis, generic/fake degrees, a/A-values, Frobenius eigenvalues, actual/almost Harish-Chandra series and Fourier blocks. Family blocks are canonically ordered by first global character index; sourceFamilyOrder records the incidental Julia dictionary order. Every block retains literal source characterIndices, local labels and Fourier row/column order; special/cospecial indices are global and zero based. Polynomial coefficients use sorted sparse Laurent terms in the exact basis (1,zeta3), with rational signs/denominators normalized and zero terms omitted. Complete integral root/coroot matrices distinguish isogenies. Numeric evaluations at odd field sizes 3,5,9 are supplemental and checked against the symbolic source before export. Actual and almost Harish-Chandra series keep their different memberships and relative groups. All paired matrices and the complete ambient Frobenius are retained, including conjugate D4 involutions and central inversion.',
  cases,
});
verifyTwistedDCharacterInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/unipotent-characters-twisted-d.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact unipotent-character cases`);
