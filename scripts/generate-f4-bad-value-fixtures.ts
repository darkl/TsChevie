import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyF4BadValueInventory } from '../test/fixtures/verify-f4-bad-values.ts';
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
    throw new Error('Unexpected F4 reference revision');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/f4-bad-unipotent-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_F4_BAD_VALUES_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('f4-bad-unipotent-values.json', header.slice(prefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-f4-bad-unipotent-values-v1') {
  throw new Error('Missing pinned F4 bad-characteristic value provenance');
}
const fixture = checkedFixture('f4-bad-unipotent-values.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/f4-bad-unipotent-values.jl',
  polynomialSchema: 'chevie-exact-cyclotomic-laurent-v1',
  sourceOverlay: source.sourceOverlay,
  conventions:
    'All indices zero based. Full actual-character rows follow the37 standalone F4 names. Rational columns retain the full geometric component classes:28 in characteristic3,35 in characteristic2. localUnipotent uses the inverse ordinary component-character transform, with conjugation and class-size weights. Laurent triples [q exponent,a,b] use the declared (1,zeta_N) basis modulo Phi_N, with sorted exponents, normalized exact rational signs/denominators and omitted zero terms. Each group computes every ICC block once for both column modes and symbolic/numeric comparisons. All Springer/almost-character blocks contribute according to their recorded correspondence:25+1+1+1 at p=3;25+1+5+1+1+1+1 at p=2. Regular C3/C4 components use generator-power class order. Exact numeric samples retain both cyclotomic coordinates; local-system samples may be rational. Six paired-root, lattice, central-torus and ambient-basis frames cover each characteristic. Ordinary tests never start Julia.',
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_F4_BAD_VALUES '))
    .map((line) =>
      parseOracleItem(
        'f4-bad-unipotent-values.json',
        'cases',
        line.slice('TSCHEVIE_F4_BAD_VALUES '.length),
      ),
    ),
});
verifyF4BadValueInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/f4-bad-unipotent-values.json'),
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} complete exact F4 bad-characteristic value inputs`);
