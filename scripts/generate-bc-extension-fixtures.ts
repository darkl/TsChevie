// Explicit pinned Julia generation; ordinary tests use the committed exact oracle.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { checkedFixture, oracleHeaders, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
import { normalizeBCExtensionRecord } from '../test/fixtures/BCExtensionFrame.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';

const from = process.argv.indexOf('--from');
let output: string;

if (from >= 0) {
  assert.equal(process.argv.length, from + 2, 'Supply one complete saved extension stream');
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  const source = process.env.CHEVIE_JULIA_SOURCE ?? project;
  assert(project && source, 'Set the pinned Julia project/source, or use --from');
  assert.equal(run('git', ['rev-parse', 'HEAD'], { cwd: source }).trim(), forkRevision);
  run(
    'git',
    [
      'apply',
      '--reverse',
      '--check',
      join(repository, 'scripts/oracles/patches/chevie-jl-exact-x-table.patch'),
    ],
    { cwd: source },
  );
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/classical-bc-extensions.jl'),
    ],
    { timeout: 1200000, maxBuffer: 32 * 1024 * 1024 },
  );
}

const key = 'classical-bc-extensions.json';
const [header] = oracleHeaders(key, output, 'TSCHEVIE_BC_EXTENSIONS_SOURCE ');
assert.equal(header.revision, forkRevision);
assert.equal(header.schema, 'chevie-bc-extensions-v1');
const patch = 'scripts/oracles/patches/chevie-jl-exact-x-table.patch';
const fixture = checkedFixture(key, {
  schema: header.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel & Goetz Pfeiffer (C) 1994-2012. Copyright (c) 2025 Jean Michel and contributors.',
    patch: {
      file: patch,
      sha256: createHash('sha256')
        .update(await readFile(join(repository, patch)))
        .digest('hex'),
    },
  },
  generator: 'scripts/oracles/classical-bc-extensions.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Complete Green and unipotent tables in rational-class and component-local-system column order. Values use integer exponents in v=sqrt(q); ICC scalar=P[y,x], L and omega use integer exponents in q. Sparse triples have exact rational coordinates in (1,zeta3), sorted exponents and no zero terms. All coefficients here are rational. Relative Cartan matrices use quotient-C and faithful-Spin-B frames. sourceRelativeCartan preserves the literal Julia matrix; sourceRelativeFrame certifies its chain ordering up to root-length duality, without changing any matrix coefficient or local-system label. ICC omega is independently recomputed by the determinant-twisted Weyl character sum and checked as transpose(P)*L*P. Spin component columns and faithful characters use the independent Clifford normalization of spin-b-values.jl and are aligned with every literal Julia character value; ordinary character tables do not identify geometric component groups. Indices are zero based. The paired matrices, full ambient F and permutation retain the actual extension lattice and input root order. The central torus cancels from class sizes, while its actual Frobenius is retained in supplemental group and centralizer orders. Normal tests never start Julia.',
  cases: output
    .split(/\r?\n/)
    .filter((line) => line.startsWith('TSCHEVIE_BC_EXTENSIONS '))
    .map((line) =>
      parseOracleItem(
        key,
        'cases',
        JSON.stringify(normalizeBCExtensionRecord(line.slice('TSCHEVIE_BC_EXTENSIONS '.length))),
      ),
    ),
});
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles', key),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact B/C extension cases`);
