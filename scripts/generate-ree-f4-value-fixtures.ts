import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; routine tests read committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import * as api from 'tschevie';
import { verifyReeValueInventory } from '../test/fixtures/verify-ree-f4-values.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';
import { reeGAPCertificate } from './ree-f4-gap-control.ts';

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
      join(repository, 'scripts/oracles/ree-f4-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_REE_F4_VALUES_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('ree-f4-values.json', header.slice(prefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-ree-f4-values-v1') {
  throw new Error('Missing pinned Ree actual-value provenance');
}
const fixture = checkedFixture('ree-f4-values.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team; relative Suzuki coset Copyright (C) 1992-2001 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/ree-f4-values.jl',
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  cyclotomicOrder: 8,
  cyclotomicModulus: ['1', '0', '0', '0', '1'],
  sourceOverlay: source.sourceOverlay,
  sourceFiles: source.sourceFiles,
  conventions:
    'All indices are zero based. Actual rows contain all 21 catalog characters. Springer rows select almost Harish-Chandra slots, comparison scalars precede the literal transpose Fourier transform, and preferred Green signs remain separate. Both complete rational-class and local-system tables retain their full labels and geometric indices. The field size Q=2^(2m+1); CHEVIE parameter v=sqrt(Q), and internal integral interpolation parameter t=2^m satisfy Q=2t^2. Polynomials are sorted nonzero [integer v exponent, four exact rational coordinates] in (1,zeta8,zeta8^2,zeta8^3). Numeric samples use the same Phi8 coefficient coordinates. All seven stable Springer blocks contribute through their recorded almost-character indices and exact Frobenius phases. One source ICC factorization per series is reused across both column conventions and numeric controls. Five paired frames preserve the caller lattice and exceptional isogeny. Routine tests never run Julia.',
  himstedtControl: {
    url: 'https://arxiv.org/abs/0910.1991v1',
    table: 'A.1',
    polynomialVariable: 'v=sqrt(Q)',
    characterIndices: [8, 11, 9, 12],
    columnNames: ['F4(a2)_(1)', '(B2)2'],
    epsilon4: { order: 4, exponent: 3 },
    convention:
      'Low/high Suzuki pairs use one epsilon4=-i on the preferred c1,11/c1,3 representatives; inverse representatives use the conjugate phase.',
  },
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_REE_F4_VALUES '))
    .map((line) =>
      parseOracleItem('ree-f4-values.json', 'cases', line.slice('TSCHEVIE_REE_F4_VALUES '.length)),
    ),
});
const gapFrom = process.argv.indexOf('--gap-from');
if (gapFrom < 0) {
  throw new Error('Supply the pinned public CTblLib ctotwis1.tbl with --gap-from');
}
fixture.gapControl = reeGAPCertificate(
  api,
  fixture,
  await readFile(process.argv[gapFrom + 1], 'utf8'),
);
verifyReeValueInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/ree-f4-values.json'),
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} complete exact Ree actual-value cases`);
