import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia export/import; ordinary tests read the committed exact fixture.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyF4GreenInventory } from '../test/fixtures/verify-f4-green-icc.ts';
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
    throw new Error('Unexpected F4 Green reference revision');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/f4-green-icc.jl'),
    ],
    { timeout: 1_200_000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_F4_GREEN_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'f4-green-icc.json',
  header.slice('TSCHEVIE_F4_GREEN_SOURCE '.length),
);
if (source?.revision !== forkRevision || source?.schema !== 'chevie-f4-green-icc-v1') {
  throw new Error('Missing pinned F4 Green/ICC provenance');
}
const fixture = checkedFixture('f4-green-icc.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/f4-green-icc.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Sparse exact Laurent terms [q exponent, rational 1-coordinate, rational zeta3-coordinate], sorted by exponent with reduced fractions and zero terms omitted; all coefficients here are rational. All indices zero based. Good characteristic p>3 or generic0. Green rows concatenate the25 principal Weyl classes in Carter order and the rank-zero class with empty name. Rational columns use the existing F4 component-class order; localGreen uses lexicographic geometric class/component-character indices. ICC P[y,x] is the coefficient of Y_y in X_x; L is the stored pairing and omega=P^T L P. Principal ICC columns use CHEVIE phi labels in Alvis-Carter/Kondo order; the cuspidal singleton is Id on the S4 sign system F4(a3)^(1111). Levi indices use the caller paired-root frame; relative Cartan/character axes stay canonical. The two Green transforms share the literal source ICC blocks. Actual unipotent character values are not generated.',
  sourceOverlay: source.sourceOverlay,
  weyl: source.weyl,
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_F4_GREEN '))
    .map((line) =>
      parseOracleItem('f4-green-icc.json', 'cases', line.slice('TSCHEVIE_F4_GREEN '.length)),
    ),
});
verifyF4GreenInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/f4-green-icc.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact F4 Green and ICC inputs`);
