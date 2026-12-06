import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/lusztig-twisted-d.jl explicitly and supply --from <output>');
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_LUSZTIG_TWISTED_D_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'lusztig-twisted-d.json',
  header.slice('TSCHEVIE_LUSZTIG_TWISTED_D_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-lusztig-twisted-d-v1') {
  throw new Error('Missing pinned twisted-D Lusztig oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_LUSZTIG_TWISTED_D '))
  .map((line) =>
    parseOracleItem(
      'lusztig-twisted-d.json',
      'cases',
      line.slice('TSCHEVIE_LUSZTIG_TWISTED_D '.length),
    ),
  );
if (cases.length !== 92) {
  throw new Error('Incomplete twisted-D Lusztig export');
}

const fixture = checkedFixture('lusztig-twisted-d.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      '(C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel. Copyright (c) 2025 Jean Michel and contributors.',
  },
  sourceFiles: source.sourceFiles,
  generator: 'scripts/oracles/lusztig-twisted-d.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Order-two D rational Levis in odd characteristic. Caller roots and Weyl words are zero based; full F acts on ambient character rows. Induction has rational Levi source rows and actual ambient-character columns; restriction is its exact transpose. A compatible fork frame starts with the two ambient exchanged ends. The classical source can be split or order two, with the exact A1(q^2) and unitary A3 boundary models. Remaining signed cycles give GL_m(q^d) or U_m(q^d) factors; they follow the lowest geometric block with the last tensor factor varying fastest. Torus factors retain every signed cycle, including the anisotropic rank-one factor. Actual paired Levi lattices, full normalized Frobenius, native character parameters, generic/fake degree polynomials, a/A, phases and actual target Harish-Chandra series are retained. Whole-Levi generic/fake polynomials, native induction wrappers and full symbolic generic-order degree recomposition are checked during explicit export. Canonical exact Laurent coefficients use reduced rational terms in basis (1,zeta3). Ordinary tests never start Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/lusztig-twisted-d.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact twisted-D Lusztig induction/restriction cases`);
