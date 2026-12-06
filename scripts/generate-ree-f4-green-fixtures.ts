import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyReeGreenInventory } from '../test/fixtures/verify-ree-f4-green.ts';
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
      join(repository, 'scripts/oracles/ree-f4-green.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_REE_F4_GREEN_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('ree-f4-green.json', header.slice(prefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-ree-f4-green-v1') {
  throw new Error('Missing pinned Ree provenance');
}
const fixture = checkedFixture('ree-f4-green.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/ree-f4-green.jl',
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  cyclotomicOrder: 8,
  cyclotomicModulus: ['1', '0', '0', '0', '1'],
  sourceOverlay: source.sourceOverlay,
  conventions:
    'All indices are zero based. Q=2t^2 with t=2^m, m nonnegative, is the field size. Polynomial terms are [integer exponent of v=sqrt(Q), four exact rational coordinates] in the Phi8 power basis (1,zeta8,zeta8^2,zeta8^3), sorted with zero terms omitted. Ordinary Green rows are the eleven principal F4 coset classes; class words identify them uniquely while the printed 8a label occurs twice. Five paired frames transport generator words and Levi indices from the canonical long,long,short,short frame. Seven Frobenius-stable Springer blocks have sizes11+1+3+1+1+1+1, with full geometric component-character indices, preferred extensions, coroot-first integral relative Cartan matrices (F4 long,long,short,short and relative B2 short,long) and separate exceptional pullbacks. Coset cardinalities are underlying group sizes; their Frobenius orders are separate. Nonprincipal generalized ICC and actual values are separate capabilities. All source ICC blocks are computed once and reused for both Green column modes; the fixture records only principal Green rows. Component expansion uses F-coset characters and twisted class-size weights, including full geometric D8. Class-size terms use the existing exact rational Q-Laurent schema. Determinants det(I-t*wJ) use integer powers of t. Samples at Q=2,8,32,128 supplement complete symbolic coefficient comparisons. Routine tests never start Julia.',
  weyl: source.weyl,
  cases: lines
    .filter((line) => line.startsWith('TSCHEVIE_REE_F4_GREEN '))
    .map((line) =>
      parseOracleItem('ree-f4-green.json', 'cases', line.slice('TSCHEVIE_REE_F4_GREEN '.length)),
    ),
});
verifyReeGreenInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/ree-f4-green.json'),
  JSON.stringify(metadata, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact Ree Springer and ordinary Green inputs`);
