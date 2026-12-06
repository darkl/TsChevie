import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
import { parseJson } from '../test/fixtures/JsonValues.ts';
// Explicit Julia export/import. Routine tests read the committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyTrialityInventory } from '../test/fixtures/verify-triality-values.ts';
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
      join(repository, 'scripts/oracles/triality-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const sourcePrefix = 'TSCHEVIE_TRIALITY_SOURCE ';
const header = lines.find((line) => line.startsWith(sourcePrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('triality-values.json', header.slice(sourcePrefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-triality-values-v1') {
  throw new Error('Missing pinned oracle provenance');
}
const basisPrefix = 'TSCHEVIE_TRIALITY_BASIS ';
const basisLine = lines.find((line) => line.startsWith(basisPrefix));
if (!basisLine) {
  throw new Error('Missing preferred-extension and Fourier data');
}
const prefix = 'TSCHEVIE_TRIALITY ';
const fixture = checkedFixture('triality-values.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/triality-values.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Sorted sparse [v exponent, rational coordinate of 1, rational coordinate of zeta3] terms. All powers are even and zeta3 coordinates vanish. Principal Green rows retain literal CHEVIE Weyl-coset class names; the unique rank-zero row is named cuspidal. sourceGreenClassNames retains the raw relative labels. Unipotent rows retain literal CHEVIE character names. Both rational-class and local-system column conventions are retained. Indices are zero based; hc is the source one-based almost-Harish-Chandra index. Complete ambient root/coroot lattices and Frobenius matrices are recorded. Source direct numeric tables are checked against symbolic specialization in both column modes. For odd simply connected cases, componentDescent separately records full split-geometric components, the induced Frobenius action, and effective-character lifts; geometricClasses retains the oracle effective quotient used by table columns.',
  independentReference: {
    title:
      'N. Spaltenstein, Caractères unipotents de 3D4(Fq), Comment. Math. Helv. 57 (1982), 676–691',
    url: 'https://www.e-periodica.ch/cntmng?pid=com-001%3A1982%3A57%3A%3A42',
    sections: '§0.6, §1 and Table 2, pp. 677, 681–682, 688',
    rowAlignment: { rho1: 'phi2,1', rho2: 'phi2,2' },
    regularColumns: { split: '62(11)', twisted: '62(2)' },
  },
  basis: parseJson(basisLine.slice(basisPrefix.length)),
  cases: lines
    .filter((line) => line.startsWith(prefix))
    .map((line) => parseOracleItem('triality-values.json', 'cases', line.slice(prefix.length))),
});
verifyTrialityInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/triality-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact labeled triality cases; Spaltenstein checks passed`);
