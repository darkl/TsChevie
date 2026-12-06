import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia export/import; ordinary tests read the committed exact fixture.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyF4BadGreenInventory } from '../test/fixtures/verify-f4-bad-green-icc.ts';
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
      join(repository, 'scripts/oracles/f4-bad-green-icc.jl'),
    ],
    { timeout: 1_200_000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_F4_BAD_GREEN_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'f4-bad-green-icc.json',
  header.slice('TSCHEVIE_F4_BAD_GREEN_SOURCE '.length),
);
if (source?.revision !== forkRevision || source?.schema !== 'chevie-f4-bad-green-icc-v1') {
  throw new Error('Missing pinned F4 Green/ICC provenance');
}
const fixture = checkedFixture('f4-bad-green-icc.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/f4-bad-green-icc.jl',
  polynomialSchema: 'chevie-exact-cyclotomic-laurent-v1',
  coefficientBasis:
    'Each case declares N=coefficientOrder and ascending Phi_N=coefficientModulus; [a,b] means a+b*zeta_N in the exact rational power basis.',
  conventions:
    'All indices zero based. Sparse Laurent terms [q exponent, a, b] use the declared exact (1,zeta_N) power basis, sorted exponents, normalized rational strings and omitted zeros. Every q exponent is integral. Green rows concatenate all native Springer series:25+1+1+1 in characteristic3,25+1+5+1+1+1+1 in characteristic2. Rational classes use full component-class indices; localGreen uses geometric support/component-character indices. The F4(a3) S3 sign singleton remains at series1 in characteristic2; relative B2 is series2. Preferred relative Cartan/character order is fixed; cuspidal Levi indices transport with paired input roots. Both Green column conventions reuse one source ICC block set. P[y,x] expands X_x in Y_y; L is stored and omega=P^T L P. Numeric specializations are supplemental exact coordinates, and actual unipotent-character values are deferred.',
  sourceOverlay: source.sourceOverlay,
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_F4_BAD_GREEN '))
    .map((line) =>
      parseOracleItem(
        'f4-bad-green-icc.json',
        'cases',
        line.slice('TSCHEVIE_F4_BAD_GREEN '.length),
      ),
    ),
});
verifyF4BadGreenInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/f4-bad-green-icc.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact F4 Green and ICC inputs`);
