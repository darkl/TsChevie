import {checkedFixture, parseOracleHeader, parseOracleItem} from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia generation; ordinary tests read the committed exact fixture.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { verifyGSpinInventory } from '../test/fixtures/verify-gspin-values.ts';

const from = process.argv.indexOf('--from');
let output: string;

if (from >= 0) {
  assert.equal(process.argv.length, from + 2, 'Supply one complete saved GSpin stream');
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  const source = process.env.CHEVIE_JULIA_SOURCE ?? project;
  assert(project && source, 'Set CHEVIE_JULIA_PROJECT and CHEVIE_JULIA_SOURCE, or use --from');
  assert.equal(run('git', ['rev-parse', 'HEAD'], { cwd: source }).trim(), forkRevision);
  const patch = join(repository, 'scripts/oracles/patches/chevie-jl-exact-x-table.patch');
  run('git', ['apply', '--reverse', '--check', patch], { cwd: source });
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/gspin-values.jl'),
    ],
    { timeout: 1800000, maxBuffer: 64 * 1024 * 1024 },
  );
}

function records(prefix: ("TSCHEVIE_GSPIN_SOURCE") | ("TSCHEVIE_GSPIN")) {
  return output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix + ' '))
    .map((line: string) => parseOracleItem('gspin-values.json', 'cases', line.slice(prefix.length + 1)));
}

const [header] = records('TSCHEVIE_GSPIN_SOURCE');
assert.equal(header?.revision, forkRevision);
assert.equal(header.schema, 'chevie-gspin-values-v1');
const patchFile = 'scripts/oracles/patches/chevie-jl-exact-x-table.patch';
const fixture = checkedFixture('gspin-values.json', {
  schema: header.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      '(C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
    patch: {
      file: patchFile,
      sha256: createHash('sha256')
        .update(await readFile(join(repository, patchFile)))
        .digest('hex'),
    },
  },
  generator: 'scripts/oracles/gspin-values.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Standard even GSpin uses the dual CSO paired matrices in the basis e0,e1,...,en. Frobenius acts on row characters on the right. Sparse triples are [v exponent, exact rational coordinate of 1, exact rational coordinate of zeta3]; zero terms are omitted. Matrices retain complete Julia rows and both rational-class and local-system column orders. All class/local-system pairs and degeneracies are zero based. Split periodic symbols retain both constituents. Numeric fields are supplemental. The characteristic-two twisted-D UnipotentValues rejection is source evidence, and is tested separately against the independent connected-quotient construction.',
  cases: records('TSCHEVIE_GSPIN'),
});
verifyGSpinInventory(fixture);
const so = JSON.parse(
  await readFile(join(repository, 'test/fixtures/oracles/split-so-values.json'), 'utf8'),
);
const twisted = JSON.parse(
  await readFile(join(repository, 'test/fixtures/oracles/twisted-d-values.json'), 'utf8'),
);
const p2 = JSON.parse(
  await readFile(
    join(repository, 'test/fixtures/oracles/classical-characteristic-two.json'),
    'utf8',
  ),
);

for (const entry of fixture.cases) {
  if (entry.invertCenter) {
    continue;
  }

  let control;
  let cyclotomicCoordinates = false;

  if (entry.twisted) {
    control = twisted.cases.find(
      (c: { family: string; dimension: number; characteristic: number; }) =>
        c.family === 'so-' &&
        c.dimension === entry.dimension &&
        c.characteristic === entry.characteristic,
    );
  } else if (entry.characteristic === 2) {
    control = p2.cases.find((c: { family: string; dimension: number; }) => c.family === 'so' && c.dimension === entry.dimension);
  } else {
    control = so.cases.find((c: { dimension: number; characteristic: number; }) => c.dimension === entry.dimension && c.characteristic === 0);
    cyclotomicCoordinates = true;
  }

  assert(control, 'Missing complete connected-quotient source control');
  const keys = ['green', 'localGreen', 'classSizes'] as const;

  if (entry.unipotent !== undefined) {
    keys.push('unipotent', 'localUnipotent');
  }

  for (const key of keys) {
    let expected = control[key];

    if (cyclotomicCoordinates) {
      const polynomial = (terms) =>
        terms.map(([exponent, coordinates]) => {
          assert.equal(coordinates[1], '0');
          return [exponent, coordinates[0], '0'];
        });
      if (key === 'classSizes') {
        expected = expected.map(polynomial);
      } else {
        expected = expected.map((row) => row.map(polynomial));
      }
    }

    assert.deepEqual(
      entry[key],
      expected,
      `GSpin${entry.dimension} p=${entry.characteristic} twisted=${entry.twisted}: ${key} differs from its SO source control`,
    );
  }

  for (const key of [
    'columnNames',
    'rationalClasses',
    'greenRowNames',
    'unipotentRowNames',
    'localSystems',
  ] as const) {
    assert.deepEqual(entry[key], control[key], 'Connected-quotient label order differs: ' + key);
  }
}

const split = fixture.cases[0];
const inverted = fixture.cases.at(-1);
for (const key of [
  'green',
  'unipotent',
  'localGreen',
  'localUnipotent',
  'classSizes',
  'columnNames',
  'localSystems',
] as const) {
  assert.deepEqual(
    inverted[key],
    split[key],
    'Central inversion changed the unipotent restriction: ' + key,
  );
}
assert.deepEqual(split.specializations[0].regularCentralizers, ['324', '324']);
assert.deepEqual(inverted.specializations[0].regularCentralizers, ['648', '648']);
fixture.centralInversionControl = {
  splitCase: 0,
  invertedCase: fixture.cases.length - 1,
  fieldSize: '3',
  splitRegularCentralizers: ['324', '324'],
  invertedRegularCentralizers: ['648', '648'],
};
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/gspin-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((entry) => '    ' + JSON.stringify(entry)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${fixture.cases.length} complete GSpin oracle cases`);
