import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import. Ordinary tests and CI read committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/harish-chandra-a.jl explicitly and supply --from <output>');
}
const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_HC_A_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'harish-chandra-a.json',
  header.slice('TSCHEVIE_HC_A_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-harish-chandra-a-v1') {
  throw new Error('Missing pinned Harish-Chandra oracle provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HC_A '))
  .map((line) =>
    parseOracleItem('harish-chandra-a.json', 'cases', line.slice('TSCHEVIE_HC_A '.length)),
  );
if (cases.length !== 16) {
  throw new Error('Incomplete induction export');
}
const fixture = checkedFixture('harish-chandra-a.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel & Goetz Pfeiffer (C) 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  sourceFiles: source.sourceFiles,
  generator: 'scripts/oracles/harish-chandra-a.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Zero-based simple-root indices in the full input paired root frame. The A-chain starts at the lower-numbered endpoint; selected adjacent roots determine ordered GL block sizes, including singleton blocks. Last factor varies fastest. Induction rows are Levi partition tuples and columns ambient partitions; restriction is its adjoint with reversed axes. Native CHEVIE scalar has ambient rows and Levi columns. Raw Levi tuple order is retained and transported to Cartesian block order in tests. Multiplicities are exact constant polynomials; degrees and the parabolic index retain their full q-polynomials. Canonical terms are sorted nonzero [integer q exponent, reduced rational constant, zero zeta3 coordinate]. Both expected and actual use the same schema. Source hc_restrict has a row/column DimensionMismatch on nontrivial inputs; restriction uses the adjoint induction matrix. Native subgroup degree output is retained as reference-only; checked GL-block generic degrees give the Levi basis, with exact symbolic recomposition independently verified against the induction matrix and flag index. Routine tests never start Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/harish-chandra-a.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact split-A induction/restriction cases`);
