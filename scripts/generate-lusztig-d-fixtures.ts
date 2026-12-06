import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/lusztig-d.jl explicitly and supply --from <output>');
}
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_LUSZTIG_D_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'lusztig-d.json',
  header.slice('TSCHEVIE_LUSZTIG_D_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-lusztig-d-v1') {
  throw new Error('Missing pinned D rational-Levi oracle provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_LUSZTIG_D '))
  .map((line) =>
    parseOracleItem('lusztig-d.json', 'cases', line.slice('TSCHEVIE_LUSZTIG_D '.length)),
  );
if (cases.length !== 53) {
  throw new Error('Incomplete D rational-Levi export');
}
const fixture = checkedFixture('lusztig-d.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  sourceFiles: source.sourceFiles,
  generator: 'scripts/oracles/lusztig-d.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Split type-D ambient data with zero-based simple roots and written Weyl words. Source rows are rational Levi tensor characters, last factor fastest; target columns use the public Cartan fork frame. A native-to-public target character permutation and the literal native matrix accompany each full matrix. Source split-D frame transport is explicit; degenerate symbols retain their constituent index. Signed images use one-based natural coordinates; first-end A chains conjugate the first coordinate sign for GL orbit detection. The initial classical factor may be split or order-two D (D2 and D3 use A1 x A1 / A3 identifications). GL block cycles give GL_m(q^d) or U_m(q^d). Original paired Levi rows, ambient lattice and normalized Frobenius are retained. Complete generic/fake/induced degrees and signed degree index use canonical nonzero Laurent terms with reduced rational coefficients in basis (1,zeta3). Whole-Levi generic/fake degrees, native induction wrappers and full symbolic induced-degree recomposition are checked during generation. Ordinary tests and CI do not start Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/lusztig-d.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact D Lusztig induction/restriction cases`);
