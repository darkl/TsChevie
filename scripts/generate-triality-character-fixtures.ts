import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyTrialityCharacterInventory } from '../test/fixtures/verify-triality-characters.ts';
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
      join(repository, 'scripts/oracles/unipotent-characters-triality.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_CHARACTERS_TRIALITY_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'unipotent-characters-triality.json',
  header.slice(headerPrefix.length),
);

if (
  source?.revision !== forkRevision ||
  source?.schema !== 'chevie-unipotent-characters-triality-v1'
) {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_CHARACTERS_TRIALITY ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) =>
    parseOracleItem('unipotent-characters-triality.json', 'cases', line.slice(prefix.length)),
  );
const fixture = checkedFixture('unipotent-characters-triality.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.',
  },
  generator: 'scripts/oracles/unipotent-characters-triality.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Exact triality character names, Harish-Chandra parameters, generic/fake polynomials, a/A, eigenvalues, actual/almost series and literal family Fourier blocks. The public harishChandra parameter normalizes the source empty principal cuspidal name to Id; sourceCharacterParameters retains every raw source pair, including the rank-zero relative parameter [1]. Family blocks are sorted by their least global index, preserving member order [6,3,2,7] for C2 and all local labels. sourceFamilyOrder records the literal source grouping. Simple-root indices are zero based. Paired integral lattices and the complete ambient Frobenius distinguish adjoint, simply connected and 3gpin8 forms; orientation 1 squares the full orientation-0 matrix. Generic polynomials use sorted Laurent exponents and exact normalized coefficients in (1,zeta3), with zero terms omitted. Supplemental q=2,3,4,5,8,9 degrees cover characteristic two and odd fields and are checked against source numeric degrees before export. Standalone character metadata has no defining-prime argument.',
  cases,
});
verifyTrialityCharacterInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/unipotent-characters-triality.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact unipotent-character cases`);
