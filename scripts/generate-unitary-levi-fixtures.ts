import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/unitary-levi.jl explicitly and supply --from <output>');
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_UNITARY_LEVI_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'unitary-levi.json',
  header.slice('TSCHEVIE_UNITARY_LEVI_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-unitary-levi-v1') {
  throw new Error('Missing pinned unitary Levi oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_UNITARY_LEVI '))
  .map((line) =>
    parseOracleItem('unitary-levi.json', 'cases', line.slice('TSCHEVIE_UNITARY_LEVI '.length)),
  );
if (cases.length !== 26) {
  throw new Error('Incomplete rational-Levi induction export');
}

const fixture = checkedFixture('unitary-levi.json', {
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
  generator: 'scripts/oracles/unitary-levi.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Zero-based caller simple roots and ambient reflection words, multiplied in written character-row order. The ambient unitary Frobenius and actual paired Levi lattices are retained. Frobenius wF must normalize the Levi; Harish-Chandra cases have an F-stable standard Levi and empty word. The A-chain starts at its lowest-numbered endpoint. Geometric GL block sizes include singletons. Rational factor cycles follow the forward natural permutation w followed by reversal; each starts at its lowest block. An even cycle of length d supplies GL_m(q^d), and an odd cycle supplies U_m(q^d), marked unitary:true. Last rational factor varies fastest. Source labels are tensor products of the literal factor catalogs, with explicit Id torus factors; native whole-Levi names are retained separately. Partitions transport all native rows into this basis. Native scalar has ambient rows and Levi columns; public induction uses its transpose and restriction its adjoint. Both Lusztig wrappers are checked; rational-parabolic matrices also equal native HC induction. The native hc_restrict dimension error is retained separately. Complete signed integer matrices and generic/fake/induced degrees use chevie-exact-laurent-v1: sorted nonzero integer q exponents and normalized rationals in basis (1,zeta3), with zero second coordinate. Degree-index normalization uses the full actual generic orders and generic signs independently of the implementation. Normal tests read fixtures without Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/unitary-levi.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact unitary Levi induction/restriction cases`);
