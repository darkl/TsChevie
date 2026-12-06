// Explicit pinned Julia metadata export/import; normal tests use the committed fixture.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { normalizeClassicalFieldRecord } from '../test/fixtures/ClassicalFieldFrame.ts';
import { checkedFixture, oracleHeaders, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';

const from = process.argv.indexOf('--from');
let output: string;

if (from >= 0) {
  assert.equal(process.argv.length, from + 2);
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  const source = process.env.CHEVIE_JULIA_SOURCE ?? project;
  assert(project && source, 'Set the pinned Julia project/source, or use --from');
  assert.equal(run('git', ['rev-parse', 'HEAD'], { cwd: source }).trim(), forkRevision);
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/classical-field-metadata.jl'),
    ],
    { timeout: 1200000, maxBuffer: 32 * 1024 * 1024 },
  );
}

const key = 'classical-field-metadata.json';
const prefix = 'TSCHEVIE_CLASSICAL_FIELDS ';
const [header] = oracleHeaders(key, output, 'TSCHEVIE_CLASSICAL_FIELDS_SOURCE ');
assert.equal(header.revision, forkRevision);
assert.equal(header.schema, 'chevie-classical-fields-v1');
const fixture = checkedFixture(key, {
  schema: header.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel & Goetz Pfeiffer (C) 1994-2012. (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/classical-field-metadata.jl',
  conventions:
    'Pure exact class and Springer metadata at formal q=1 and explicit prime powers. All indices are zero based; rational class representatives and component character indices retain their separate meanings. Classes, component labels, closure covers, Springer local systems and actual paired lattices retain geometric order. Public B/C relative roots use C; nonprincipal D uses B, with sourceRelativeCartan/frame retaining and certifying the native matrix up to signed-Weyl root ordering and duality. Principal D keeps its native frame. Raw Levi subset order is retained and compared as an index set in the caller frame. Odd order-two D records include preferred relative Frobenius. No Green, ICC or value matrices are constructed during export or class queries. Characteristic-two order-two D is outside this fixture.',
  cases: output
    .split(/\r?\n/)
    .filter((line) => line.startsWith(prefix))
    .map((line) =>
      parseOracleItem(
        key,
        'cases',
        JSON.stringify(normalizeClassicalFieldRecord(line.slice(prefix.length))),
      ),
    ),
});
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles', key),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact finite-field classical metadata cases`);
