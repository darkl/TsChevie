import {
  checkedFixture,
  parseOracleHeader,
  parseOracleItem,
  readFixture,
} from '../test/fixtures/FixtureIO.ts';
// Explicit independent reconstruction; normal tests never launch Julia.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyEvenTwistedDInventory } from '../test/fixtures/verify-even-twisted-d-values.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';

const from = process.argv.indexOf('--from');
let output;
if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  if (!project) {
    throw new Error('Set CHEVIE_JULIA_PROJECT or use --from');
  }
  if (run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim() !== forkRevision) {
    throw new Error('Unexpected reference revision');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/even-twisted-d-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 8 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_EVEN_TWISTED_D ';
const headerPrefix = 'TSCHEVIE_EVEN_TWISTED_D_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('even-twisted-d-values.json', header.slice(headerPrefix.length));
if (
  source?.revision !== forkRevision ||
  source?.schema !== 'chevie-even-twisted-d-reconstruction-v1'
) {
  throw new Error('Missing pinned oracle provenance');
}
const fixture = checkedFixture('even-twisted-d-values.json', {
  schema: source.schema,
  status: 'independent-reconstruction',
  greenSource: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice: 'Copyright (c) 2025 Jean Michel and contributors. (C) Frank Luebeck 1994-2001.',
  },
  mathematicalSources: [
    {
      authors: 'Meinolf Geck',
      url: 'https://arxiv.org/abs/2403.02434v2',
      result: 'Section 3.8(b) and Proposition 3.9: f0 in twisted rank four',
    },
    {
      authors: 'Jonas Hetz',
      url: 'https://arxiv.org/abs/2403.02434v2',
      result: 'Appendix 7.1(b), 7.2, 7.6 and Table 3: f1 and f2 in twisted rank five',
    },
  ],
  generator: 'scripts/oracles/even-twisted-d-values.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Sorted sparse [v exponent, rational coordinate of 1, rational coordinate of zeta3] terms. Actual-character rows are literal CHEVIE symbols. ordinaryDecomposition has ordinary Deligne-Lusztig rows and actual-character columns in the orders of twisted-d-values.json. Append the published nonuniform combinations to obtain an invertible square matrix; solve it against ordinary Green rows and the published functions. Positive regular/6211 values define the canonical representatives of Proposition 3.9 / Appendix 7.6, labeled (11); (2) is the other component class. Local-system columns are the inverse component-character transform in literal CHEVIE order: for C2, ^(11) is the nontrivial character and ^(2) is trivial. Source UnipotentValues remains unsupported: these expected tables are independent reconstructions, not Julia UnipotentValues results. Integral isogeny controls have equal Green tables in both column modes. No external generic-character-table data or code is incorporated.',
  cases: lines
    .filter((line) => line.startsWith(prefix))
    .map((line) =>
      parseOracleItem('even-twisted-d-values.json', 'cases', line.slice(prefix.length)),
    ),
});
const greenFixture = readFixture(
  'twisted-d-values.json',
  join(repository, 'test/fixtures/oracles/twisted-d-values.json'),
);
verifyEvenTwistedDInventory(fixture, greenFixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/even-twisted-d-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} independently reconstructed exact tables`);
