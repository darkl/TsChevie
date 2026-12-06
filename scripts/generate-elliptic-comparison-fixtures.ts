import {checkedFixture, parseOracleHeader, parseOracleItem} from '../test/fixtures/FixtureIO.ts';
// Explicit reference generation; ordinary tests read the committed certificate.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { verifyEllipticComparison } from '../test/fixtures/verify-elliptic-comparison.ts';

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
      join(repository, 'scripts/oracles/elliptic-comparison.jl'),
    ],
    { timeout: 3600000, maxBuffer: 32 * 1024 * 1024 },
  );
}

function records(suffix: string) {
  const prefix = `TSCHEVIE_ELLIPTIC${suffix} `;
  return output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => parseOracleItem('twisted-d-elliptic.json', 'cases', line.slice(prefix.length)));
}

const [source] = records('_SOURCE');
assert.equal(source?.revision, forkRevision, 'Missing pinned oracle provenance');
assert.equal(source?.schema, 'chevie-elliptic-comparison-v1');
const cases = records('');
assert.deepEqual(
  cases.map((entry) => entry.rank),
  [9],
);

for (const entry of cases) {
  verifyEllipticComparison(entry);
}

const metadata = {
  schema: source.schema,
  status: 'exact-symbolic-comparison-certificate',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice: '(C) Frank Luebeck 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  mathematicalSources: [
    {
      url: 'https://arxiv.org/abs/1103.5172',
      result:
        'Lusztig-Xue Theorem 1.3: the elliptic boundary class lies in the closure of every class meeting the minimal Bruhat cell',
    },
    {
      url: 'https://arxiv.org/abs/1007.5040',
      result: 'Lusztig Theorem 0.2: homogeneity on the elliptic boundary',
    },
    {
      url: 'https://arxiv.org/abs/1003.0412',
      result:
        'Lusztig Sections 2.3, 4.4(b), 5.2: absolute minimal length, boundary centralizer dimension, and prime-to-characteristic stabilizer order',
    },
    {
      url: 'https://arxiv.org/abs/2403.02434v2',
      result:
        'Hetz Appendix 7.6 and Geck Proposition 3.9: regular root-product cell and standard D4 positive representative',
    },
  ],
  generator: 'scripts/oracles/elliptic-comparison.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  coefficientSchema: 'reduced-rational-strings',
  conventions:
    'Sparse polynomial terms are sorted [v exponent, rational coordinate of 1, rational coordinate of zeta3] triples; every exponent is even and every zeta3 coordinate is zero. Matrix coefficients are reduced rational strings with positive denominators. Numerical indices are zero based, while signed permutation images use one-based absolute coordinates. Frame keys are opaque IDs. Relative B generator 0 has parameter q^2 and folds to the two commuting D spin generators; the other generators have parameter q. Absolute D coordinates have their fork at the end, and Frobenius flips the last coordinate. Nonuniform indices use the oriented almost-character order of the companion reduction fixture. Only dimension-certified closure exclusions and equal-dimension boundary remainders are used. Every emitted affine coefficient row is retained; a pivot-minor inverse certifies its rank. The regular root-product anchor chooses the common sign for a coequal kernel. A certificate for this input is separate from a proof of success at every rank or a new value-table capability.',
};
await writeFile(
  join(repository, 'test/fixtures/oracles/twisted-d-elliptic.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n')}\n  ]\n}\n`,
);
console.log('Wrote exact elliptic comparison constraints and rank certificate');
