import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyICCTrialityInventory } from '../test/fixtures/verify-icc-triality.ts';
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
      join(repository, 'scripts/oracles/icc-triality.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_ICC_TRIALITY_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('icc-triality.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-icc-triality-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_ICC_TRIALITY ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('icc-triality.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('icc-triality.json', {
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
  generator: 'scripts/oracles/icc-triality.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Literal triality ICC P, L and omega for adjoint, simply connected and 3gpin8 data, both graph orientations, p=0,2,3,5. P[y,x] is the coefficient of Y_y in X_x, in preferred relative-character order; all indices are zero based. Relative Frobenius retains the oriented three-cycle. Every input uses a fresh source ICC cache, so opposite graph orientations are independently evaluated and checked by the determinant-twisted fake-degree reconstruction of omega=P^T L P. Simply connected odd-characteristic component indices lift the effective source groups into their full geometric V4 groups using the independently checked center character action. Raw sourceLocalSystems and sourceRowNames remain diagnostics; componentDescent records full character tables, Frobenius permutations and the effective-to-geometric lifts. In characteristic two the nonprincipal rank-zero series has scalar 1 and L=omega=q^8; the Green q^2 shift is separate. All polynomial coefficients use canonical exact Laurent data in basis (1,zeta3), with numerical specialization supplemental. Normal tests never start Julia.',
  cases,
});
verifyICCTrialityInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/icc-triality.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact triality D4 ICC cases`);
