import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/lusztig-triality.jl explicitly and supply --from <output>');
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_LUSZTIG_TRIALITY_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'lusztig-triality.json',
  header.slice('TSCHEVIE_LUSZTIG_TRIALITY_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-lusztig-triality-v1') {
  throw new Error('Missing pinned triality Lusztig oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_LUSZTIG_TRIALITY '))
  .map((line) =>
    parseOracleItem(
      'lusztig-triality.json',
      'cases',
      line.slice('TSCHEVIE_LUSZTIG_TRIALITY '.length),
    ),
  );
if (cases.length !== 146) {
  throw new Error('Incomplete triality Lusztig export');
}

const fixture = checkedFixture('lusztig-triality.json', {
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
  generator: 'scripts/oracles/lusztig-triality.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Triality D4 in adjoint, simply connected and 3gpin8 forms, both graph orientations and reordered paired roots. Caller roots and words are zero based; full F acts on ambient character rows. Induction has source rows and ambient columns; restriction is its exact transpose. All eight target records retain actual Harish-Chandra labels and parameters. The seven torus classes follow native CHEVIE coset classwords. A torus has a single Id character indexed by a GL1 model, with no asserted extension-field factorization; its full rational lattice is retained separately. Proper non-torus A1 orbits use GL2 indexing models at q or q^3, with geometric blocks in selected input-root order and cycles following normalized Levi F. Full-group sources use one triality tensor factor. Nonsplit central and arm Levis use w0s and w0t; within-Levi corrections normalize away. Both complete maps, generic/fake coefficients, a/A, eigenvalues, actual paired Levi/Frobenius data and the signed generic-order degree index are recorded. Whole-Levi degrees/fakes, native induction wrappers and full symbolic degree recomposition are checked during export. Coefficients use canonical reduced rational Laurent terms in basis (1,zeta3). Ordinary tests never start Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/lusztig-triality.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact triality Lusztig induction/restriction cases`);
