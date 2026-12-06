import {checkedFixture, parseOracleHeader, parseOracleItem} from '../test/fixtures/FixtureIO.ts';
// Explicit pinned reference generation. Routine tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import * as api from 'tschevie';
import { verifySplitSOInventory } from '../test/fixtures/verify-split-so-values.ts';

const from = process.argv.indexOf('--from');
let output;

if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  if (!project || run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim() !== forkRevision) {
    throw new Error('Set CHEVIE_JULIA_PROJECT to the pinned source, or use --from');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/split-so-values.jl'),
    ],
    { timeout: 1800000, maxBuffer: 96 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const records = (kind: string) =>
  lines
    .filter((line) => line.startsWith('TSCHEVIE_SPLIT_SO' + kind + ' '))
    .map((line) => parseOracleItem('split-so-values.json', 'cases', line.slice(('TSCHEVIE_SPLIT_SO' + kind + ' ').length)));
const [source] = records('_SOURCE');
if (source?.revision !== forkRevision || source?.schema !== 'chevie-split-so-values-v1') {
  throw new Error('Missing pinned reference provenance');
}

const fixture = checkedFixture('split-so-values.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/split-so-values.jl',
  mathematicalSources: [
    {
      url: 'https://www.math.auckland.ac.nz/~obrien/research/unipotent.pdf#page=18',
      result:
        'Gonshaw–Liebeck–O’Brien, Table 5: all 18 SO8 rational class centralizers, including the unequal 3311 pair',
    },
    {
      url: 'https://arxiv.org/abs/2004.01686',
      result: 'Lübeck, Section 2.2 equation (3): nonprincipal Green-block orthogonality and norms',
    },
    {
      url: 'https://arxiv.org/abs/2003.14231',
      result: 'Malle–Rotilio, Section 2.1 equation (1): ordinary Green values at the identity',
    },
  ],
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'i'],
  conventions:
    'Sorted sparse [integer v exponent, [reduced rational coordinate of 1, reduced rational coordinate of i]] terms modulo Phi_4=X^2+1; zeros omitted. These SO tables have rational coefficients and even v exponents. Indices are zero based. Rational columns follow geometric-class order then component-class order; local-system columns follow geometric-class order then component-character order. Principal Green rows retain split type D Weyl degeneracy indices; nonprincipal rows use signed relative Weyl classes. Unipotent rows are symbols with explicit periodic indices. All literal source tables, root matrices, component characters, Springer supports, class sizes and both column modes are retained. Adjoint fusion matches complete component-character columns and retains every center-trivial Green block, including nonprincipal ones in higher rank. Numeric field checks supplement exact symbolic parity.',
  cases: records('').map((record) => ({
    cyclotomicOrder: 4,
    cyclotomicModulus: ['1', '0', '1'],
    ...record,
  })),
});
verifySplitSOInventory(api, fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/split-so-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} complete split SO oracle records`);
