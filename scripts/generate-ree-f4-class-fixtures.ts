import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact data.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyReeF4Inventory } from '../test/fixtures/verify-ree-f4-classes.ts';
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
      join(repository, 'scripts/oracles/ree-f4-class-metadata.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_REE_F4_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'ree-f4-class-metadata.json',
  header.slice('TSCHEVIE_REE_F4_SOURCE '.length),
);
if (source?.revision !== forkRevision || source?.schema !== 'chevie-ree-f4-class-metadata-v1') {
  throw new Error('Missing pinned Ree F4 provenance');
}
const fixture = checkedFixture('ree-f4-class-metadata.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/ree-f4-class-metadata.jl',
  conventions:
    'All indices zero based. Five crystallographic paired frames use long,long,short,short canonical order. The symmetric reference Frobenius is transported exactly to J; full pullbacks are tJ with Q=2t^2 and t=2^m, including m=100. Matrix entries and group orders use exact integer strings; basis inversion is over BigInt rationals. Stable geometric classes retain their full component groups; D8 on F4(a2) has a separate component Frobenius and three twisted classes. Rational component indices enumerate the declared F-coset classes. Field parameters are Q, not its square root. The full group at Q=2 is retained. Public Springer/Green/ICC and actual-value capabilities are separate; no Green or ICC matrices are constructed by this exporter.',
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_REE_F4_CLASS '))
    .map((line) =>
      parseOracleItem(
        'ree-f4-class-metadata.json',
        'cases',
        line.slice('TSCHEVIE_REE_F4_CLASS '.length),
      ),
    ),
});
verifyReeF4Inventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/ree-f4-class-metadata.json'),
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} complete exact Ree F4 class cases`);
