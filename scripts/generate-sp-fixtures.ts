import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia export/import; ordinary tests consume the committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifySymplecticInventory } from '../test/fixtures/verify-symplectic-values.ts';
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
      join(repository, 'scripts/oracles/classical-sp.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_SP_VALUES_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('classical-sp.json', header.slice(headerPrefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-symplectic-values-v1') {
  throw new Error('Missing pinned oracle provenance');
}
const prefix = 'TSCHEVIE_SP_VALUES ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('classical-sp.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('classical-sp.json', {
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
  generator: 'scripts/oracles/classical-sp.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Sorted sparse [v exponent, exact rational coordinate of 1, exact rational coordinate of zeta3] terms; the last coordinate is zero. Thus odd v powers are genuine half-integral q powers. Numeric a+b*sqrt(d) uses the positive real square root and exact rational coordinates, with d the defining prime for an odd Frobenius power or 1 for rational values. Source numeric tables are computed directly and checked against symbolic specialization. Class and local-system pairs use zero-based CHEVIE indices. Green rows follow the relative Weyl class order, with signed partitions encoded C<rank>:positive|negative; A1 and the trivial group are translated to signed parameters. Unipotent rows use normalized symbol labels (upper|lower); literal CHEVIE character names are retained separately. Component characters expand local systems to rational classes; the inverse character transform checks the local-system oracle columns against the public rational-class tables.',
  cases,
});
verifySymplecticInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/classical-sp.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact symplectic value cases`);
