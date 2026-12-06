import {
  checkedFixture,
  oracleHeaders,
  oracleRecords,
  readFixture,
  requiredFixture,
} from '../test/fixtures/FixtureIO.ts';
// Explicit patched Julia profile; routine tests use its committed exact output.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { exactRecordDigest, verifyDEightP2Inventory } from '../test/fixtures/verify-d-eight-p2.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';

const from = process.argv.indexOf('--from');
let streams;
if (from >= 0) {
  assert(process.argv.length > from + 1, 'Supply one or more saved streams');
  streams = await Promise.all(process.argv.slice(from + 1).map((file) => readFile(file, 'utf8')));
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  const source = process.env.CHEVIE_JULIA_SOURCE ?? project;
  assert(project && source, 'Set CHEVIE_JULIA_PROJECT and CHEVIE_JULIA_SOURCE, or use --from');
  assert.equal(run('git', ['rev-parse', 'HEAD'], { cwd: source }).trim(), forkRevision);
  const patch = join(repository, 'scripts/oracles/patches/chevie-jl-exact-x-table.patch');
  run('git', ['apply', '--reverse', '--check', patch], { cwd: source });
  streams = [
    run(
      process.env.JULIA ?? 'julia',
      [
        '--startup-file=no',
        `--project=${resolve(project)}`,
        join(repository, 'scripts/oracles/split-d-eight-p2.jl'),
        process.env.CHEVIE_D8_FORM ?? 'pso',
      ],
      { timeout: 3600000, maxBuffer: 128 * 1024 * 1024 },
    ),
  ];
}

const patchFile = 'scripts/oracles/patches/chevie-jl-exact-x-table.patch';
const patchSha = createHash('sha256')
  .update(await readFile(join(repository, patchFile)))
  .digest('hex');
const original = readFixture(
  'classical-characteristic-two.json',
  join(repository, 'test/fixtures/oracles/classical-characteristic-two.json'),
);
const expected = original.cases.find(
  (entry: { family: string; dimension: number }) =>
    entry.family === 'pso' && entry.dimension === 12,
);
const cases = [];
const regressions = [];
let sourceSha;

for (const output of streams) {
  const [header] = oracleHeaders(
    'classical-d-eight-p2.json',
    output,
    'TSCHEVIE_SPLIT_D8_P2_SOURCE ',
  );
  assert.equal(header?.revision, forkRevision);
  assert.equal(header?.schema, 'chevie-split-d-eight-p2-v1');
  assert.equal(header.patchSha256, patchSha, 'Source patch digest differs');
  if (sourceSha !== undefined) {
    assert.equal(header.patchedSourceSha256, sourceSha);
  }
  sourceSha = header.patchedSourceSha256;
  const [control] = oracleRecords(
    'classical-characteristic-two.json',
    'cases',
    output,
    'TSCHEVIE_D8_P2_CONTROL ',
  );
  assert.deepEqual(
    control,
    expected,
    'Complete patched D6 control differs from the original oracle',
  );
  const values = oracleRecords(
    'classical-d-eight-p2.json',
    'cases',
    output,
    'TSCHEVIE_SPLIT_D8_P2 ',
  );
  const checks = oracleRecords(
    'classical-d-eight-p2.json',
    'regressions',
    output,
    'TSCHEVIE_SPLIT_D8_P2_REGRESSION ',
  );
  assert.equal(values.length, 1);
  assert.equal(checks.length, 1);
  cases.push(...values);
  regressions.push(...checks);
}

const fixture = checkedFixture('classical-d-eight-p2.json', {
  schema: 'chevie-split-d-eight-p2-v1',
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      '(C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
    patch: { file: patchFile, sha256: patchSha, patchedSourceSha256: sourceSha },
  },
  generator: 'scripts/oracles/split-d-eight-p2.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Sorted sparse [v exponent, rational coordinate of 1, rational coordinate of zeta3] triples; all exponents are even and zeta3 coordinates vanish. Rows and both column conventions retain the complete classical characteristic-two fixture conventions. Class/local-system pairs and regression row/column indices are zero based; hc retains its one-based source index. Each group computes its ICC blocks once, then reuses them for Green/value row operations, both column transforms, and q=2,4,8. Numeric entries are exact decimal integers. The full D6 control, including all coefficients and labels, must equal the earlier unpatched oracle before import. The legacy regression explicitly reenacts the original narrowed-X row transform; the patched public Julia constructors are checked against exact row recomposition.',
  controls: [
    { family: 'pso', dimension: 12, sha256: exactRecordDigest(requiredFixture(expected)) },
  ],
  regressions,
  cases,
});
verifyDEightP2Inventory(fixture, original);
const { cases: entries, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/classical-d-eight-p2.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${entries.map((entry) => '    ' + JSON.stringify(entry)).join(',\n')}\n  ]\n}\n`,
);
console.log(
  `Wrote ${cases.length} complete exact D8 characteristic-two forms; full D6 control matched`,
);
