import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
import type { OracleFixtureMap } from '../test/fixtures/OracleFixtureTypes.ts';
// Explicit Julia export/import; ordinary tests consume the committed exact fixtures.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyClassicalP2Inventory } from '../test/fixtures/verify-classical-p2-values.ts';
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
      join(repository, 'scripts/oracles/classical-characteristic-two.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_CLASSICAL_P2_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader(
  'classical-characteristic-two.json',
  header.slice(headerPrefix.length),
);
if (source?.revision !== forkRevision || source?.schema !== 'chevie-classical-p2-values-v1') {
  throw new Error('Missing pinned oracle provenance');
}
const prefix = 'TSCHEVIE_CLASSICAL_P2 ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) =>
    parseOracleItem('classical-characteristic-two.json', 'cases', line.slice(prefix.length)),
  );
const fixture: OracleFixtureMap['classical-characteristic-two.json'] = checkedFixture(
  'classical-characteristic-two.json',
  {
    schema: source.schema,
    status: 'parity',
    source: {
      project: 'Chevie.jl',
      revision: forkRevision,
      url: forkUrl,
      license: 'MIT',
      notice:
        'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2012. (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.',
    },
    generator: 'scripts/oracles/classical-characteristic-two.jl',
    polynomialSchema: 'chevie-exact-half-laurent-v1',
    polynomialVariable: 'v',
    fieldSizeRelation: 'q=v^2',
    coefficientBasis: ['1', 'zeta3'],
    conventions:
      'Sorted sparse [v exponent, exact rational coordinate of 1, exact rational coordinate of zeta3] terms with q=v^2; all exponents are even and zeta3 coordinates vanish. Both column modes and literal source labels are retained. Class/local-system pairs and almost-character row indices are zero based; hc retains the source one-based series index. Characteristic-two nonprincipal Springer blocks survive the Fourier transform with their cuspidal-Levi normalization. Numeric integer tables at q=2,4,8 are computed directly and checked against exact symbolic specialization in both modes. Full tables in this baseline inventory cover ranks through B6/C6 and D6. The separate patched D8 profile retains its complete tables. A historical D8 q=2 observation records overflow at the unpatched source pin; its flag count is checked independently. Type B uses its symplectic partition convention in characteristic two; epsilon-zero parts distinguish equal Jordan partitions. D symbols and Weyl parameters retain degenerate indices. Rank-one isomorphisms retain type-A labels.',
    oracleLimitations: [
      {
        family: 'D',
        rank: 8,
        characteristic: 2,
        fieldSize: '2',
        api: 'GreenTable',
        observedForm: 'pso16',
        observedEntry: 'identity Weyl class on the identity unipotent class',
        sourceScalarType: 'Int64',
        scope: 'unpatched pinned source',
        actual: '-5794825296738953491',
        expected: '12651918776970598125',
        difference: '18446744073709551616',
        reason:
          'At the unpatched source pin, XTable entries narrow to Int64 before the Weyl-character row transform; their sum overflows. Full D8 tables are outside this fixture inventory. The q=2 flag count is checked independently.',
      },
    ],
    cases,
  },
);
if (source.patchSha256 !== undefined) {
  const file = 'scripts/oracles/patches/chevie-jl-exact-x-table.patch';
  const digest = createHash('sha256')
    .update(await readFile(join(repository, file)))
    .digest('hex');
  if (source.patchSha256 !== digest) {
    throw new Error('Source ICC-cache patch differs');
  }
  Object.assign(fixture.source, {
    patch: { file, sha256: digest, patchedSourceSha256: source.patchedSourceSha256 },
  });
}
verifyClassicalP2Inventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/classical-characteristic-two.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact characteristic-two classical value cases`);
