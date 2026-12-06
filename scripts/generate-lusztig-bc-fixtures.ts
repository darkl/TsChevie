import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/lusztig-bc.jl explicitly and supply --from <output>');
}
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_LUSZTIG_BC_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'lusztig-bc.json',
  header.slice('TSCHEVIE_LUSZTIG_BC_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-lusztig-bc-v1') {
  throw new Error('Missing pinned B/C rational-Levi oracle provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_LUSZTIG_BC '))
  .map((line) =>
    parseOracleItem('lusztig-bc.json', 'cases', line.slice('TSCHEVIE_LUSZTIG_BC '.length)),
  );
if (cases.length !== 48) {
  throw new Error('Incomplete B/C rational-Levi export');
}
const fixture = checkedFixture('lusztig-bc.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel & Goetz Pfeiffer (C) 1994-2012. Copyright (c) 2025 Jean Michel and contributors.',
  },
  sourceFiles: source.sourceFiles,
  generator: 'scripts/oracles/lusztig-bc.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Split B/C ambient root data. Caller simple roots and written reflection words are zero based. Signed images are one-based signed coordinate images, independently recovered from the paired reflection matrix in the canonical B/C chain. The initial selected segment supplies the classical factor, first in the character tensor tuple. Remaining GL blocks are grouped into Frobenius cycles; a negative sign product gives U_m(q^d), marked unitary:true, and a positive product gives GL_m(q^d). Last rational factor varies fastest. Full actual Levi rows, ambient lattice rank and normalized Frobenius are retained. Native Lusztig scalar has ambient rows and Levi columns; public induction transposes it and adjoint restriction reverses the axes. Literal native names and factor partition/symbol parameters transport row order. Full source/target a/A and normalized eigenvalue metadata accompany the literal parameters. Full coefficient matrices, generic/fake/induced degrees and signed degree index use sorted nonzero Laurent terms and reduced rationals in basis (1,zeta3), with zero second coordinate. Comparison scalars are exact signed integer strings for the almost Harish-Chandra pieces. Native induction/restriction wrappers, whole-Levi generic/fake degrees, actual generic orders/signs and complete symbolic induced-degree recomposition are checked during export. Ordinary tests use fixtures without Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/lusztig-bc.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact B/C Lusztig induction/restriction cases`);
