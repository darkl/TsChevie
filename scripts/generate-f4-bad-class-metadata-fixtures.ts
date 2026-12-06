import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia fixture step; ordinary tests use only the committed JSON.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyF4BadClassInventory } from '../test/fixtures/verify-f4-bad-class-metadata.ts';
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
    throw new Error('Unexpected F4 bad-characteristic reference revision');
  }

  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/f4-bad-class-metadata.jl'),
    ],
    { timeout: 1_200_000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_F4_BAD_CLASS_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('f4-bad-class-metadata.json', header.slice(prefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-f4-bad-class-metadata-v1') {
  throw new Error('Missing pinned F4 bad-characteristic provenance');
}

const fixture = checkedFixture('f4-bad-class-metadata.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/f4-bad-class-metadata.jl',
  coefficientBasis:
    'Each case declares N=coefficientOrder (3 or 4) and Phi_N=coefficientModulus, in ascending powers. Every character value is two canonical rational strings [a,b], representing a+b*zeta_N. Both source and independent comparisons reduce to this same power basis; no display printer or approximation is used.',
  conventions:
    'All indices are zero based. ASCII class labels remove TeX subscripts, including the characteristic-two suffix 2. Class, component and relative Weyl-character order retain the source conventions. Relative Cartan matrices use preferred Alvis-Carter/Kondo or B2 frames; Levi indices and any weighted Dynkin diagram use the caller frame. A null weighted diagram means that the source instead supplies the characteristic-specific Springer-fiber dimension. The formal record and the three finite-field branches have the same split component basis. All Green, ICC and value matrices are excluded from generation.',
  independentReferences: [
    {
      title:
        'Geck, The character table of the finite Chevalley group F4(q) for q a power of 2, section 4.1',
      url: 'https://link.springer.com/article/10.1007/s00013-023-01879-6',
      check:
        'There are 35 rational unipotent classes, citing Shinoda Theorem 2.1. All 35 local systems are retained; the S3 sign singleton on F4(a3) is included.',
    },
  ],
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_F4_BAD_CLASS '))
    .map((line) =>
      parseOracleItem(
        'f4-bad-class-metadata.json',
        'cases',
        line.slice('TSCHEVIE_F4_BAD_CLASS '.length),
      ),
    ),
});

verifyF4BadClassInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/f4-bad-class-metadata.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact F4 bad-characteristic metadata cases`);
