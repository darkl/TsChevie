import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia export/import; ordinary tests consume the committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyRankOneInventory } from '../test/fixtures/verify-rank-one-values.ts';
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
      join(repository, 'scripts/oracles/rank-one-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_RANK_ONE_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('rank-one-values.json', header.slice(headerPrefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-rank-one-values-v1') {
  throw new Error('Missing pinned oracle provenance');
}
const prefix = 'TSCHEVIE_RANK_ONE ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('rank-one-values.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('rank-one-values.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2012.',
  },
  generator: 'scripts/oracles/rank-one-values.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Sorted sparse [v exponent, exact rational coordinate of 1, exact rational coordinate of zeta3] terms with v=sqrt(q); the zeta3 coordinate is zero. Numeric coordinates a+b*sqrt(d) use positive square roots and squarefree d. Direct numeric Julia tables are checked against symbolic specialization. Class and local-system pairs are zero based. Type-A principal Green rows and unipotent rows retain partition order (11,2); the trivial relative Weyl group has empty partition and public row label cuspidal. Source Weyl class names are retained. Rational labels include both component conjugacy-class suffixes when the component group is nontrivial. Both column modes are exported; the inverse component-character transform checks local-system columns through the public rational-class API. Paired integral root data distinguish Sp/SL, PSp/PGL and CSp/GL, including their ambient bases.',
  cases,
});
verifyRankOneInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/rank-one-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact rank-one value cases`);
