import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia import; ordinary tests read committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';

const from = process.argv.indexOf('--from');
if (from < 0) {
  throw new Error('Run scripts/oracles/harish-chandra-d.jl explicitly and supply --from <output>');
}

const lines = (await readFile(process.argv[from + 1], 'utf8')).split(/\r?\n/);
const header = lines.find((line) => line.startsWith('TSCHEVIE_HC_D_SOURCE '));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'harish-chandra-d.json',
  header.slice('TSCHEVIE_HC_D_SOURCE '.length),
);
if (source?.revision !== forkRevision || source.schema !== 'chevie-harish-chandra-d-v1') {
  throw new Error('Missing pinned D Harish-Chandra oracle provenance');
}

const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_HC_D '))
  .map((line) =>
    parseOracleItem('harish-chandra-d.json', 'cases', line.slice('TSCHEVIE_HC_D '.length)),
  );
if (cases.length !== 62) {
  throw new Error('Incomplete D Harish-Chandra export');
}

const fixture = checkedFixture('harish-chandra-d.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      '(C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  sourceFiles: source.sourceFiles,
  generator: 'scripts/oracles/harish-chandra-d.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientDomain: 'Q',
  conventions:
    'Split type D. Zero-based caller simple roots; actual paired Levi rows and full ambient lattice rank retained. chain is the canonical fork order. When both fork ends are selected, classicalRank is the initial D segment (including D2 and D3), classicalRoots is its support sorted in the input numbering, and remaining GL blockSizes include singletons. Otherwise the chosen end and the tail form an A chain; forkOrientation records its end (0 or 1). The classical model is adjoint with the same presented Cartan matrix as its sorted support; D2 retains a nested pair of A1 partition parameters and D3 uses its A3 partition. Other classical parameters are normalized symbols with explicit degeneracy. Product characters place the classical factor first, then GL blocks in chain order, last factor fastest. Literal native labels and factor parameters transport source order. Native geometry can choose another fork frame: nativeChain, nativeTargetCharacterOrder, nativeSourceCharacterAction and the literal nativeInduction are retained. Aligned matrices use the declared public Cartan frame; exact diagram actions are computed on standalone adjoint Cartan models with matching native character order. Both full matrices use source rows for induction and its exact adjoint for restriction. Native HC principal coefficients are independently checked against induction for the actual Weyl subgroup. Full generic/fake/induced degrees and parabolic index are compared in canonical exact Laurent coefficients. Complete symbolic degree recomposition is checked before export. The native HC restriction wrapper error is retained separately; ordinary tests and CI do not run Julia.',
});
await writeFile(
  new URL('../test/fixtures/oracles/harish-chandra-d.json', import.meta.url),
  JSON.stringify(fixture, null, 2).slice(0, -2) +
    ',\n  "cases": [\n' +
    cases.map((c) => '    ' + JSON.stringify(c)).join(',\n') +
    '\n  ]\n}\n',
);
console.log(`Wrote ${cases.length} exact D Harish-Chandra induction/restriction cases`);
