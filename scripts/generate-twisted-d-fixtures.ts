import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia export/import; ordinary tests consume the committed exact fixtures.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyTwistedDInventory } from '../test/fixtures/verify-twisted-d-values.ts';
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
      join(repository, 'scripts/oracles/twisted-d-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_TWISTED_D_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('twisted-d-values.json', header.slice(headerPrefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-twisted-d-values-v1') {
  throw new Error('Missing pinned oracle provenance');
}
const prefix = 'TSCHEVIE_TWISTED_D ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('twisted-d-values.json', 'cases', line.slice(prefix.length)));
const symbolsPrefix = 'TSCHEVIE_TWISTED_D_SYMBOLS ';
const symbolCases = lines
  .filter((line) => line.startsWith(symbolsPrefix))
  .map((line) =>
    parseOracleItem('twisted-d-values.json', 'cases', line.slice(symbolsPrefix.length)),
  );
const fixture = checkedFixture('twisted-d-values.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice: 'Copyright (c) 2025 Jean Michel and contributors. (C) Frank Luebeck 1994-2001.',
  },
  generator: 'scripts/oracles/twisted-d-values.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Sorted sparse [v exponent, rational coordinate of 1, rational coordinate of zeta3] terms with q=v^2. All exponents are even and zeta3 coordinates vanish. Both rational-class and local-system column modes retain literal source labels. Indices are zero based; hc is the source one-based almost-Harish-Chandra index. Principal rows use preferred extensions on the odd signed-cycle coset; nonprincipal rows use signed relative Weyl groups. Source numeric tables are checked against symbolic specialization. The full integral Frobenius matrix includes central torus directions.',
  oracleLimitations: [
    {
      characteristic: 2,
      api: 'UnipotentValues',
      scope: 'Order-two D at ranks 4, 5 and 6, both column modes; q=2,4,8',
      error: 'unipotent values for 2D require odd characteristic',
      status: 'unsupported',
    },
    {
      characteristic: 'odd',
      api: 'Spin GreenTable and UnipotentValues',
      status: 'reference-only',
      reason:
        'Spin component-character tables, their Frobenius action and additional Springer series require separate verification. In rank five at q=3 the source labels the regular order-four component as C2 x C2, whereas the geometric component is C4. Half-spin spin-node interchange must first preserve the integral character lattice.',
    },
  ],
  symbolCases,
  cases,
});
verifyTwistedDInventory(fixture);
const { cases: records, symbolCases: symbols, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/twisted-d-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "symbolCases": [\n${symbols.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ],\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact twisted-D value cases`);
