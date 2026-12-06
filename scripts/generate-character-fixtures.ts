import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyCharacterInventory } from '../test/fixtures/verify-unipotent-characters.ts';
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
      join(repository, 'scripts/oracles/unipotent-characters-a.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_CHARACTERS_A_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('unipotent-characters-a.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-unipotent-characters-a-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_CHARACTERS_A ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) =>
    parseOracleItem('unipotent-characters-a.json', 'cases', line.slice(prefix.length)),
  );
const fixture = checkedFixture('unipotent-characters-a.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2001.',
  },
  generator: 'scripts/oracles/unipotent-characters-a.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Character order and names come from UnipotentCharacters/charnames. Partitions are decreasing, in increasing lexicographic order; the torus character is Id with parameter [1]. All character, Levi and special-character indices are zero based; special and cospecial indices address the global character array. Fourier rows and columns follow each family characterIndices. Degree and fakeDegree are sorted sparse [Laurent exponent, exact rational coordinate of 1, exact rational coordinate of zeta3] terms, with normalized fractions and zero terms omitted. Type A coefficients lie in Z; the zeta3 coordinate is zero. Fake degrees use the corresponding almost-character index. Harish-Chandra relative Cartan matrices use the relative group numbering. No characteristic parameter is needed for these generic split type A characters.',
  cases,
});
verifyCharacterInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/unipotent-characters-a.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact unipotent-character cases`);
