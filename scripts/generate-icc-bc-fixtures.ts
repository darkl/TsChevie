import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyICCBCInventory } from '../test/fixtures/verify-icc-bc.ts';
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
      join(repository, 'scripts/oracles/icc-bc.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_ICC_BC_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('icc-bc.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-icc-bc-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_ICC_BC ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('icc-bc.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('icc-bc.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2012.',
  },
  generator: 'scripts/oracles/icc-bc.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Complete stored split B/C ICC P, L and omega, in source Springer-series and relative Weyl-character order. Every index is zero based. P[y][x] is the coefficient of Y_y in X_x. omega is independently recomputed by the determinant-twisted Weyl character sum, including q^(N+relativeRank-semisimpleRank-b_i-b_j), and checked as transpose(P)*L*P. Rank-one relative groups use source A1 character order (11,2), opposite to the internal signed-character order. The cuspidal-Levi Green half-power is absent from ICC P/L. SourceLocalSystems and sourceRowNames preserve literal Julia Spin indices. Spin localSystems and rowNames pull nonfaithful rows back from SO and append the single faithful Clifford character z=-1. This retains the genuine geometric component groups; raw source element orders are diagnostics, not geometric parity claims. Levi subsets retain source order in fixtures and are sorted in the public API. Characteristic-two partitions retain their epsilon-zero refinements. Higher-rank controls explicitly select all nonprincipal series. Matrices have canonical rational Laurent coefficients in basis (1,zeta3), sorted exponents and no zero terms. Numeric samples supplement coefficient comparisons and respect the defining prime. Ordinary tests never start Julia.',
  cases,
});
verifyICCBCInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/icc-bc.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact B/C ICC cases`);
