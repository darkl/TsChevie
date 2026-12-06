import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia export/import; ordinary tests use the committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyF4ClassInventory } from '../test/fixtures/verify-f4-class-metadata.ts';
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
    throw new Error('Unexpected F4 class reference revision');
  }

  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/f4-class-metadata.jl'),
    ],
    { timeout: 1_200_000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_F4_CLASS_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('f4-class-metadata.json', header.slice(prefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-f4-class-metadata-v1') {
  throw new Error('Missing pinned F4 class metadata provenance');
}

const fixture = checkedFixture('f4-class-metadata.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/f4-class-metadata.jl',
  conventions:
    'All indices are zero based. Class names use ASCII Bala-Carter notation (~ for tilde, no TeX subscripts). Geometric classes, component conjugacy classes and irreducible characters retain source order. Rational labels leave the identity component class unsuffixed and use _(...) for other component classes. Exact component-character and simple-reflection traces are decimal integer strings. Springer local systems follow Alvis-Carter (Kondo) Weyl-character order, with long simple roots first in the canonical paired F4 Cartan frame. Relative Cartan matrices use this canonical frame; Levi roots and weighted Dynkin entries use the input frame. No symbol defect is attached to these exceptional series, so defect is zero. The cuspidal singleton has almost Harish-Chandra index eight. Split good-characteristic component actions and all metadata are field independent. No Green, ICC or value matrices are generated.',
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_F4_CLASS '))
    .map((line) =>
      parseOracleItem('f4-class-metadata.json', 'cases', line.slice('TSCHEVIE_F4_CLASS '.length)),
    ),
});

verifyF4ClassInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/f4-class-metadata.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact F4 class metadata cases`);
