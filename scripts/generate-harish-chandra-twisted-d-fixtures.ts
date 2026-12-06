import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error(
    'Run scripts/oracles/harish-chandra-twisted-d.jl explicitly and supply --from <output>',
  );
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_HC_TWISTED_D_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'harish-chandra-twisted-d.json',
  header.slice('TSCHEVIE_HC_TWISTED_D_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-harish-chandra-twisted-d-v1') {
  throw new Error('Missing pinned twisted-D Harish-Chandra oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HC_TWISTED_D '))
  .map((line) =>
    parseOracleItem(
      'harish-chandra-twisted-d.json',
      'cases',
      line.slice('TSCHEVIE_HC_TWISTED_D '.length),
    ),
  );
if (cases.length !== 116) {
  throw new Error('Incomplete twisted-D Harish-Chandra export');
}

const fixture = checkedFixture('harish-chandra-twisted-d.json', {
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
  generator: 'scripts/oracles/harish-chandra-twisted-d.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Order-two D standard rational Levis in odd characteristic. Indices are zero-based caller simple roots; full F acts on ambient character rows. A compatible fork frame starts with the exchanged end nodes. Induction has Levi source rows and actual ambient-character columns; restriction is its exact transpose. The first source model, when present, is the twisted D_b factor: GL2 at q^2 for b=2, U4 for b=3, and the actual order-two D symbol catalog for b>=4. Remaining GL blocks are in chain order with the last tensor factor varying fastest. At b=0 the anisotropic rank-one torus remains in the actual Levi data and contributes one to its character basis. Literal parameters and full generic/fake coefficient records, a/A, phases, actual Harish-Chandra series, paired root/coroot lattices and full normalized F are retained. The flag index uses the actual generic-order ratio. Whole-Levi generic/fake polynomials, native induction wrappers, nonnegative HC matrices and exact full degree recomposition are checked during explicit Julia export. Canonical exact Laurent coefficients use basis (1,zeta3). Ordinary tests never start Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/harish-chandra-twisted-d.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact twisted-D Harish-Chandra induction/restriction cases`);
