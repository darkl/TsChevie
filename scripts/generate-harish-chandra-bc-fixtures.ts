import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/harish-chandra-bc.jl explicitly and supply --from <output>');
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_HC_BC_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'harish-chandra-bc.json',
  header.slice('TSCHEVIE_HC_BC_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-harish-chandra-bc-v1') {
  throw new Error('Missing pinned B/C Harish-Chandra oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HC_BC '))
  .map((line) =>
    parseOracleItem('harish-chandra-bc.json', 'cases', line.slice('TSCHEVIE_HC_BC '.length)),
  );
if (cases.length !== 23) {
  throw new Error('Incomplete B/C Harish-Chandra export');
}

const fixture = checkedFixture('harish-chandra-bc.json', {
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
  generator: 'scripts/oracles/harish-chandra-bc.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Split type B/C. Zero-based caller simple roots; actual paired Levi rows and full ambient lattice rank retained. chain is the canonical B/C chain beginning at the multiple-edge tip. classicalRank is its initial selected segment; remaining GL blockSizes include singletons. Product characters place the classical factor first when present, then GL blocks in chain order, last factor fastest. The rank-one classical factor uses A1 partitions. Factor symbols follow CHEVIE canonical component frames. Literal whole-Levi names and explicit factor parameters transport native rows into the public tensor basis. Native HC scalar has ambient rows and Levi columns; public induction uses source rows and restriction is its adjoint. The actual Weyl-subgroup induction table independently supplies the principal block. It corrects the C2 source-frame discrepancy in the pinned HC helper inside larger C groups; raw HC matrices and the disagreement flag are retained alongside exact principal source/target indices. Nonprincipal blocks retain the pinned HC coefficients. Full coefficient matrices, generic/fake/induced degrees and parabolic index use chevie-exact-laurent-v1: sorted nonzero Laurent exponents, reduced rational coordinates in basis (1,zeta3), zero second coordinate. Actual generic orders normalize the parabolic index, and complete induced degrees are independently recomposed. The known native HC restriction wrapper dimension error is recorded separately. Normal tests use the committed fixture without Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/harish-chandra-bc.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact B/C Harish-Chandra induction/restriction cases`);
