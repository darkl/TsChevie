import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyUnitaryCharacterInventory } from '../test/fixtures/verify-unitary-characters.ts';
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
      join(repository, 'scripts/oracles/unipotent-characters-unitary.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_CHARACTERS_UNITARY_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'unipotent-characters-unitary.json',
  header.slice(headerPrefix.length),
);

if (
  source?.revision !== forkRevision ||
  source?.schema !== 'chevie-unipotent-characters-unitary-v1'
) {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_CHARACTERS_UNITARY ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) =>
    parseOracleItem('unipotent-characters-unitary.json', 'cases', line.slice(prefix.length)),
  );
const fixture = checkedFixture('unipotent-characters-unitary.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2001. Frank Luebeck & Jean Michel (C) 1992--2001.',
  },
  generator: 'scripts/oracles/unipotent-characters-unitary.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Exact unitary labels and partition symbols, generic/fake degrees, a/A-values and Frobenius phases from UnipotentCharacters. Actual Harish-Chandra series and almost Harish-Chandra series are separate. All indices are zero based; a nonidentity relativeFrobenius is the permutation of relative simple roots. Fourier rows and columns follow characterIndices; special/cospecial indices are global. Polynomial coefficients use canonical sparse Laurent terms in the exact basis (1,zeta3); all unitary type A coefficients are rational. Generic degree uses the positive Ennola sign (-1)^A, fake degree uses the preferred-extension sign (-1)^a. Numeric evaluation at q=2 is supplemental. Intermediate quotient parameters retain CHEVIE coweight-index conventions.',
  cases,
});
verifyUnitaryCharacterInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/unipotent-characters-unitary.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact unipotent-character cases`);
