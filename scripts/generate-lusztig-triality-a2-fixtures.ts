import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error(
    'Run scripts/oracles/lusztig-triality-a2.jl explicitly and supply --from <output>',
  );
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_LUSZTIG_TRIALITY_A2_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'lusztig-triality-a2.json',
  header.slice('TSCHEVIE_LUSZTIG_TRIALITY_A2_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-lusztig-triality-a2-v1') {
  throw new Error('Missing pinned triality Lusztig oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_LUSZTIG_TRIALITY_A2 '))
  .map((line) =>
    parseOracleItem(
      'lusztig-triality-a2.json',
      'cases',
      line.slice('TSCHEVIE_LUSZTIG_TRIALITY_A2 '.length),
    ),
  );
if (cases.length !== 24) {
  throw new Error('Incomplete triality Lusztig export');
}

const fixture = checkedFixture('lusztig-triality-a2.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      '(C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel; Frank Luebeck & Jean Michel (C) 1992-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  sourceFiles: source.sourceFiles,
  generator: 'scripts/oracles/lusztig-triality-a2.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Split and unitary A2 rational Levis in triality D4, across adjoint, simply connected and 3gpin8 forms, both graph orientations and reordered paired roots. Indices and ambient reflection words are zero based; F is the complete character-row action. Opposite triality transports the conjugated inverse normalizer. Each source has one GL3 or U3 partition-index model while its actual paired Levi and normalized full Frobenius are retained separately. Both complete adjoint maps, literal labels/parameters, generic and fake degrees, a/A, actual Frobenius eigenvalues and the signed generic-order index are recorded. The unitary cuspidal partition 21 retains its eigenvalue. Native induction wrappers, whole-Levi degrees/fakes and complete symbolic degree recomposition are checked during explicit Julia export. Coefficients use canonical reduced rational Laurent terms in basis (1,zeta3); ordinary tests never start Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/lusztig-triality-a2.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact triality Lusztig induction/restriction cases`);
