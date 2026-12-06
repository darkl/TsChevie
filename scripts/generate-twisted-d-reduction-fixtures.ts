import {checkedFixture, parseOracleHeader, parseOracleItem} from '../test/fixtures/FixtureIO.ts';
// Explicit Julia generation of a normalization-reduction checkpoint.
// Routine tests consume the committed exact matrices without starting Julia.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { shiftAtTwo } from '../test/fixtures/affine-traces.ts';

const from = process.argv.indexOf('--from');
let output: string;

if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  assert(project, 'Set CHEVIE_JULIA_PROJECT to the pinned source, or use --from');
  assert.equal(run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim(), forkRevision);
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      '-e',
      'etd_higher_definitions_only=true; include(ARGS[1]); etd_reduction_export()',
      join(repository, 'scripts/oracles/even-twisted-d-higher.jl'),
    ],
    { timeout: 3600000, maxBuffer: 32 * 1024 * 1024 },
  );
}

function records(suffix: string) {
  const prefix = `TSCHEVIE_TD_REDUCTION${suffix} `;
  return output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => parseOracleItem('twisted-d-reduction.json', 'cases', line.slice(prefix.length)));
}

const [source] = records('_SOURCE');
assert.equal(source?.revision, forkRevision, 'Missing pinned oracle provenance');
assert.equal(source?.schema, 'chevie-twisted-d-reduction-v1');
const cases = records('');
assert.deepEqual(
  cases.map((entry) => entry.rank),
  [9],
);

for (const entry of cases) {
  assert.equal(entry.characteristic, 2);
  assert.equal(
    entry.ordinaryDecomposition.length + entry.nonuniformDecomposition.length,
    entry.unipotentSymbols.length,
  );
  assert.equal(entry.comparisonSearch.kind, 'chevie-affine-sign-search-v2');
  assert.equal(entry.comparisonSearch.status, 'incomplete');
  assert(entry.arithmeticRegression, 'Missing exact substitution regression');
  assert.equal(entry.arithmeticRegression.atTwo, (2n ** 70n).toString());
  assert.deepEqual(
    shiftAtTwo(entry.arithmeticRegression.polynomial),
    entry.arithmeticRegression.shiftedPolynomial,
  );
}

const fixture = checkedFixture('twisted-d-reduction.json', {
  schema: source.schema,
  status: 'exact-reduction-with-unresolved-normalization',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice: '(C) Frank Luebeck 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/even-twisted-d-higher.jl:etd_reduction_export',
  coefficientSchema: 'reduced-rational-strings',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  certificateRelation: 't=q-2',
  conventions:
    'All indices are zero based. Matrix columns use literal actual-character symbol order. Ordinary rows use the preferred D-coset class order; nonuniform rows concatenate every nonprincipal almost Harish-Chandra series in source order. The principal actual Harish-Chandra inventory selects Hecke trace rows without deleting rows from the Fourier reconstruction. Search signs are relative to the first anchor. A zero relative sign remains unresolved. The arithmetic regression uses sorted sparse [v exponent, rational coordinate of 1, rational coordinate of zeta3] terms with q=v^2; its shifted polynomial doubles the t exponent for t=q-2. Candidate-pair counts describe a finite automatic search and are not a completeness theorem or an oracle for unipotent values.',
  cases,
});
const { cases: entries, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/twisted-d-reduction.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${entries.map((entry) => '    ' + JSON.stringify(entry)).join(',\n')}\n  ]\n}\n`,
);
console.log(
  'Wrote the exact twisted-D reduction checkpoint; comparison normalization remains unresolved',
);
