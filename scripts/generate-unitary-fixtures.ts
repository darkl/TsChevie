import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia export/import; ordinary tests consume the committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyUnitaryInventory } from '../test/fixtures/verify-unitary-values.ts';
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
      join(repository, 'scripts/oracles/unitary-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_UNITARY_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('unitary-values.json', header.slice(headerPrefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-unitary-values-v1') {
  throw new Error('Missing pinned oracle provenance');
}
const prefix = 'TSCHEVIE_UNITARY ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('unitary-values.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('unitary-values.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Frank Luebeck & Jean Michel (C) 1992--2001. Jean Michel & Goetz Pfeiffer (C) 1994-2012.',
  },
  generator: 'scripts/oracles/unitary-values.jl',
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis:
    '1,zeta_N,...,zeta_N^(phi(N)-1), reduced modulo the recorded Phi_N; N=cyclotomicOrder per case',
  conventions:
    'Sorted sparse [v exponent, exact rational power-basis coordinates] terms, v=sqrt(q). The cyclotomic order N and Phi_N are recorded per case. Both sides use this same basis; zeros are omitted and fractions reduced. fieldBranch selects F-fixed central characters using the actual isogeny and -q action; symbolic v stays independent. Full rational-class and local-system tables are recorded. All class/local-system pairs are zero based. Principal rows retain partition labels; later Green rows are distinguished by central-character order and exponent. Literal relative Weyl labels are retained. Source symbolic tables are also checked against direct exact numerical tables at the branch field.',
  cases,
});
verifyUnitaryInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/unitary-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact unitary value cases`);
