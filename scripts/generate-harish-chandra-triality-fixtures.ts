import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error(
    'Run scripts/oracles/harish-chandra-triality.jl explicitly and supply --from <output>',
  );
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_HC_TRIALITY_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'harish-chandra-triality.json',
  header.slice('TSCHEVIE_HC_TRIALITY_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-harish-chandra-triality-v1') {
  throw new Error('Missing pinned triality Harish-Chandra oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HC_TRIALITY '))
  .map((line) =>
    parseOracleItem(
      'harish-chandra-triality.json',
      'cases',
      line.slice('TSCHEVIE_HC_TRIALITY '.length),
    ),
  );
if (cases.length !== 48) {
  throw new Error('Incomplete triality Harish-Chandra export');
}

const fixture = checkedFixture('harish-chandra-triality.json', {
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
  generator: 'scripts/oracles/harish-chandra-triality.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Triality D4 in adjoint, simply connected and 3gpin8 forms, both graph orientations and reordered paired roots. Caller roots and permutations are zero based; F is the full ambient row action. Induction uses source rows and ambient columns, restriction its exact transpose. The eight ambient records retain actual Harish-Chandra labels and parameters; principal indices are [0,1,4,5,6,2], with two cuspidals outside that series. Proper source A1 orbits use GL2 character-index models at q or q^3; Borel torus orbits use GL1 models. Geometric block indices follow input-root order, cycles the forward row action, lowest first. Full-group sources have one triality tensor factor. Models index characters independently of the actual Levi lattices. Native source parameters align tensor order; complete degree/fake polynomials, a/A, eigenvalues and the flag index accompany the exact matrix. Whole-Levi degrees/fakes, native induction wrappers and complete symbolic degree recomposition are checked during export. Coefficients use canonical reduced rational Laurent terms in basis (1,zeta3); ordinary tests never start Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/harish-chandra-triality.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact triality Harish-Chandra induction/restriction cases`);
