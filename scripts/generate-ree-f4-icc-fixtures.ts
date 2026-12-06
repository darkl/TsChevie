import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; routine tests read committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyReeICCInventory } from '../test/fixtures/verify-ree-f4-icc.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';

const from = process.argv.indexOf('--from');
let output;
if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  if (project === undefined || project.length === 0) {
    throw new Error('Set CHEVIE_JULIA_PROJECT or use --from');
  }
  if (run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim() !== forkRevision) {
    throw new Error('Unexpected Ree reference revision');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/ree-f4-icc.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_REE_F4_ICC_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('ree-f4-icc.json', header.slice(prefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-ree-f4-icc-v1') {
  throw new Error('Missing pinned Ree ICC provenance');
}
const fixture = checkedFixture('ree-f4-icc.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team; relative Suzuki coset Copyright (C) 1992-2001 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/ree-f4-icc.jl',
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  cyclotomicOrder: 8,
  cyclotomicModulus: ['1', '0', '0', '0', '1'],
  sourceOverlay: source.sourceOverlay,
  sourceFiles: source.sourceFiles,
  conventions:
    'All indices are zero based. Field size Q=2^(2m+1); CHEVIE parameter v=sqrt(Q), and internal integral interpolation parameter t=2^m satisfy Q=2t^2. Polynomials are sorted nonzero [integer v exponent, four exact rational coordinates] in (1,zeta8,zeta8^2,zeta8^3). Numeric samples use the same Phi8 coefficient coordinates. The native seven Springer blocks have sizes11+1+3+1+1+1+1; localSystems retain full geometric character indices, including D8 order3,2,1. Green rows concatenate relative coset classes, identified by rowSeries and rowWords; principal words use caller-root indices and other words use relative-generator indices. Both rational-class and local-system column modes are literal source outputs. ICC P[y,x] expands X_x in Y_y; omega is computed independently from fake-degree tensor multiplicities and checked against transpose(P)*L*P in Julia. The Suzuki B2 block has genuine odd v exponents in P/omega; its component extension and all singleton phases remain exact. One source factorization per series is reused across both Green column transforms. Five paired frames retain the caller lattice, Levi transport and exceptional Frobenius. All prior ordinary Green coefficients and class sizes are checked unchanged. Routine tests never run Julia.',
  weyl: source.weyl,
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_REE_F4_ICC '))
    .map((line) =>
      parseOracleItem('ree-f4-icc.json', 'cases', line.slice('TSCHEVIE_REE_F4_ICC '.length)),
    ),
});
verifyReeICCInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/ree-f4-icc.json'),
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact Ree ICC and generalized Green cases`);
