import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyICCAInventory } from '../test/fixtures/verify-icc-a.ts';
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
      join(repository, 'scripts/oracles/icc-a.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_ICC_A_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('icc-a.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-icc-a-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_ICC_A ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('icc-a.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('icc-a.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2001.',
  },
  generator: 'scripts/oracles/icc-a.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Principal split type-A ICC matrices with torsion-free integral root quotient, plus the rank-zero torus boundary. series is zero based; source series 1 is stored as 0. Both scalar axes use localSystems in relative Weyl-character order. scalar[y][x] is the coefficient of Y_y in X_x, retaining the stored CHEVIE matrix rather than its transposed/sorted display. L is the unnormalized Y-pairing, including class sizes; omega includes q^N and is independently computed by the determinant-twisted Weyl-character sum, then checked against transpose(scalar)*L*scalar. dimBu is in the same order and blocks groups equal dimBu in decreasing dimension, retaining original indices. rowNames label Y and columnNames label X. Geometric class indices and component characters are zero based. Full root/coroot lattices and ambient F distinguish forms and central actions. Sorted sparse Laurent terms use exact normalized rational coordinates in (1,zeta3), omitting zero terms. Numeric controls are substitutions in the same source ICC matrices, without repeated factorization. Normal tests never run Julia.',
  cases,
});
verifyICCAInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/icc-a.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact ICC cases`);
