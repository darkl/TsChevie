import {checkedFixture, parseOracleHeader, parseOracleItem} from '../test/fixtures/FixtureIO.ts';
// Explicit exact Julia export/import; normal tests consume committed data.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { verifySplitTypeAInventory } from '../test/fixtures/verify-split-a-values.ts';

const from = process.argv.indexOf('--from');
let output: string;

if (from >= 0) {
  assert.equal(process.argv.length, from + 2, 'Supply one complete saved split type-A stream');
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  const source = process.env.CHEVIE_JULIA_SOURCE ?? project;
  assert(project && source, 'Set CHEVIE_JULIA_PROJECT and CHEVIE_JULIA_SOURCE, or use --from');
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
      join(repository, 'scripts/oracles/split-a-values.jl'),
    ],
    { timeout: 1800000, maxBuffer: 64 * 1024 * 1024 },
  );
}

function records(prefix: ("TSCHEVIE_SPLIT_A_SOURCE") | ("TSCHEVIE_SPLIT_A_UNITARY_CONTROL") | ("TSCHEVIE_SPLIT_A")) {
  return output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix + ' '))
    .map((line: string) => parseOracleItem('split-a-center-values.json', 'cases', line.slice(prefix.length + 1)));
}

const [header] = records('TSCHEVIE_SPLIT_A_SOURCE');
assert.equal(header?.revision, forkRevision);
assert.equal(header.schema, 'chevie-split-a-center-values-v1');
const unitary = JSON.parse(
  await readFile(join(repository, 'test/fixtures/oracles/unitary-values.json'), 'utf8'),
);
const [control] = records('TSCHEVIE_SPLIT_A_UNITARY_CONTROL');
assert.deepEqual(
  control,
  unitary.cases.find(
    (entry: { family: string; dimension: number; fieldBranch: number; }) => entry.family === 'su' && entry.dimension === 6 && entry.fieldBranch === 5,
  ),
  'Shared exporter changed the complete SU6 control',
);
const patchFile = 'scripts/oracles/patches/chevie-jl-exact-x-table.patch';
const fixture = checkedFixture('split-a-center-values.json', {
  schema: header.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Frank Luebeck & Jean Michel (C) 1992--2001. Copyright (c) 2025 Jean Michel and contributors.',
    patch: {
      file: patchFile,
      sha256: createHash('sha256')
        .update(await readFile(join(repository, patchFile)))
        .digest('hex'),
    },
  },
  generator: 'scripts/oracles/split-a-values.jl',
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis:
    '1,zeta_N,...,zeta_N^(phi(N)-1), reduced modulo the case Phi_N; N=cyclotomicOrder',
  conventions:
    'Sparse [v exponent, exact rational power-basis coordinates], sorted by exponent with zero terms omitted. Both rational-class and local-system columns retain the full literal source labels and zero-based pairs. fieldBranch selects q-power cyclic descent with q-1, while v remains formal. Source component orders are Frobenius-effective, while the public class record retains the geometric prime-to-p center. The slmod quotient field is the existing CHEVIE coweight-index constructor parameter. Principal Green rows use split symmetric-group labels; nonprincipal rows record primitive central-character order and exponent. Numeric evaluation supplements every symbolic coefficient comparison. Nonprincipal Springer series have hc=0 in UnipotentValues. The shared exporter must preserve the complete earlier SU6 control.',
  cases: records('TSCHEVIE_SPLIT_A'),
});
verifySplitTypeAInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/split-a-center-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} complete split type-A cyclic-center cases`);
