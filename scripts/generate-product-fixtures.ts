import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import. Normal tests read the committed exact fixture.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/products.jl explicitly and supply --from <output>');
}
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_PRODUCTS_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('products.json', header.slice('TSCHEVIE_PRODUCTS_SOURCE '.length));
if (source?.revision !== forkRevision || source.schema !== 'chevie-products-v1') {
  throw new Error('Missing pinned product oracle provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_PRODUCTS '))
  .map((line) =>
    parseOracleItem('products.json', 'cases', line.slice('TSCHEVIE_PRODUCTS '.length)),
  );
if (cases.length !== 6) {
  throw new Error('Incomplete product export');
}
const fixture = checkedFixture('products.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel, Goetz Pfeiffer, Frank Luebeck and The Chevie Team (1994-2012). Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/products.jl',
  sourceFiles: source.sourceFiles,
  sourceOverlay: source.sourceOverlay,
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  cyclotomicOrder: 24,
  cyclotomicModulus: ['1', '0', '0', '0', '-1', '0', '0', '0', '1'],
  conventions:
    'Zero-based indices. Last factor varies fastest. Geometric classes and global characters use Cartesian factor order. Green rows concatenate Cartesian Springer series and their relative class rows. Component irreducibles and conjugacy classes are transported to the tensor factor basis using the full character tables and Springer correspondences; all raw source indices are retained. Rational columns group by geometric class then Cartesian component representatives. Local-system columns group by geometric class then Cartesian geometric characters. Source product closure edges are transitively reduced to immediate covers. P[y,x] and L retain CHEVIE normalization, omega=P^T L P. Sorted nonzero Laurent terms use integer exponents of v=sqrt(q), eight reduced rational coordinates in (1,zeta24,...,zeta24^7). Both complete column modes are exported. The unitary mixed case records the whole-oracle error separately and uses the direct-product tensor law on independently exported factors. Routine tests never start Julia.',
  cases,
});
await writeFile(
  new URL('../test/fixtures/oracles/products.json', import.meta.url),
  JSON.stringify({ ...fixture, cases: undefined }, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} complete exact product cases`);
