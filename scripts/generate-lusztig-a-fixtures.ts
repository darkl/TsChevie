import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/lusztig-a.jl explicitly and supply --from <output>');
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_LUSZTIG_A_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'lusztig-a.json',
  header.slice('TSCHEVIE_LUSZTIG_A_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-lusztig-a-v1') {
  throw new Error('Missing pinned Lusztig oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_LUSZTIG_A '))
  .map((line) =>
    parseOracleItem('lusztig-a.json', 'cases', line.slice('TSCHEVIE_LUSZTIG_A '.length)),
  );
if (cases.length !== 21) {
  throw new Error('Incomplete rational-Levi induction export');
}

const fixture = checkedFixture('lusztig-a.json', {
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
  generator: 'scripts/oracles/lusztig-a.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Zero-based simple-root indices and ambient reflection words, multiplied in written order on character rows. The standard Levi retains its paired root rows in the full ambient lattices. Its Frobenius is the normalized ambient Weyl twist, including its central action. The A-chain starts at the lower-numbered endpoint. Ordered GL blocks include singletons. Rational factors are Frobenius cycles of equal-sized blocks, in increasing first-block order; each cycle starts at its lowest block and follows the forward row action. A size-m cycle of length d contributes partitions of m and GL_m generic degrees at q^d. Native CHEVIE omits torus factors from printed names; the public tensor basis retains Id factors. Last rational factor varies fastest. Induction rows are Levi partition tuples and columns ambient partitions; restriction reverses these axes. Native scalar has ambient rows and Levi columns. Both native wrappers are checked against those orientations. Raw native tuple order is retained for label transport. All multiplicities are exact constant polynomials; generic and induced degrees and the signed degree index retain full q-polynomials. Canonical terms are sorted nonzero [integer q exponent, reduced rational constant, zero zeta3 coordinate], shared by expected and actual. No Julia is used in ordinary tests.',
});
await writeFile(
  new URL('../test/fixtures/oracles/lusztig-a.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact rational-Levi induction/restriction cases`);
