import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyICCHalfSpinTwistedInventory } from '../test/fixtures/verify-icc-half-spin-twisted.ts';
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
      join(repository, 'scripts/oracles/icc-half-spin-twisted.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_ICC_HALF_TWIST_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('icc-half-spin-twisted.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-icc-half-spin-twisted-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_ICC_HALF_TWIST ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('icc-half-spin-twisted.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('icc-half-spin-twisted.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001.',
  },
  generator: 'scripts/oracles/icc-half-spin-twisted.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Kernel-preserving D4 half-spin ICC P, L and omega, both half-spin orientations in odd characteristic. P[y,x] is the coefficient of Y_y in X_x; all indices are zero based. Each input uses a fresh literal source ICC cache. The source datum has paired roots/coroots relabeled into the canonical order-two D4 frame, with identical ambient Frobenius. Preferred relative-character order and relative Frobenius use that canonical frame; Levi indices, geometric supports and central characters are transported to the original input frame. rootFrameTransport certifies root/coroot equality, Frobenius and weighted-Dynkin support correspondence. centerTransport expresses the input omega,z generators in the source coweight basis modulo the coroot lattice; sourceCentralCharacter retains raw source values. The faithful series uses relative B2, distinct from the split paired-A1 C2 convention. Geometric characters inflate from PSO before the unique faithful Clifford character z=-1. The native untransported ICC enumeration fails in the pinned source and remains a reference-only diagnostic. Every Laurent coefficient is canonical exact rational data in basis (1,zeta3); numerical specializations supplement full coefficient comparisons. Normal tests never start Julia.',
  cases,
});
verifyICCHalfSpinTwistedInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/icc-half-spin-twisted.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact kernel-preserving half-spin ICC cases`);
