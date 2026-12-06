import { checkedFixture, oracleHeaders, oracleRecords } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; routine tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyF4UnipotentInventory } from '../test/fixtures/verify-f4-unipotent.ts';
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
      join(repository, 'scripts/oracles/f4-unipotent.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_F4_UNIPOTENT_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
const [source] = oracleHeaders('f4-unipotent.json', lines, prefix);
if (source?.revision !== forkRevision || source?.schema !== 'chevie-f4-unipotent-v1') {
  throw new Error('Missing pinned F4 unipotent provenance');
}

const fixture = checkedFixture('f4-unipotent.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/f4-unipotent.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  sourceOverlay: source.sourceOverlay,
  conventions:
    'All indices zero based. Character records retain 37 CHEVIE labels and actual Harish-Chandra parameters: 25 principal, five B2 bipartitions and seven cuspidal singletons. Generic/fake degrees use canonical sparse exact Laurent triples [q exponent,rational 1-coordinate,rational zeta3-coordinate]; all coefficients here are rational. Eigenvalues retain minimal root-of-unity order/exponent pairs. Fourier families are sorted by least global member while preserving literal member order and matrix orientation; D=S^T f. Actual and almost Harish-Chandra series retain their distinct Hecke parameter metadata. Values cover good characteristic only (generic 0 or p>3) in rational-class and inverse component-character columns. Each source case reuses one ICC block set. The principal 25 almost restrictions and global slot 36 supply the actual values after the transpose Fourier transform; slot 36 is positive q^6 times S4 sign on F4(a3), and every other nonprincipal almost restriction is zero. Component columns use 1111,211,22,31,4 on that class. Local-system numeric specializations are exact rationals. Paired-root reorderings transport the Levi embeddings and retain the original lattices and central torus. Ordinary tests never start Julia.',
  characters: oracleRecords('f4-unipotent.json', 'characters', lines, 'TSCHEVIE_F4_CHARACTERS '),
  values: oracleRecords('f4-unipotent.json', 'values', lines, 'TSCHEVIE_F4_VALUES '),
});
verifyF4UnipotentInventory(fixture);
const { characters, values, ...metadata } = fixture;
const serialized =
  JSON.stringify(metadata, null, 2).slice(0, -2) +
  ',\n  "characters": [\n' +
  characters.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
  '\n  ],\n  "values": [\n' +
  values.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
  '\n  ]\n}\n';
await writeFile(join(repository, 'test/fixtures/oracles/f4-unipotent.json'), serialized);
console.log(
  `Wrote ${characters.length} complete F4 character inputs and ${values.length} good-characteristic value inputs`,
);
