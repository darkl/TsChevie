import { checkedFixture, oracleHeaders, oracleRecords } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned reference export. Routine tests consume committed coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyHalfSpinInventory } from '../test/fixtures/verify-half-spin-values.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';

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
      join(repository, 'scripts/oracles/half-spin-values.jl'),
    ],
    { timeout: 1800000, maxBuffer: 96 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_HALF_SPIN_';

const [source] = oracleHeaders('half-spin-values.json', lines, 'TSCHEVIE_HALF_SPIN_SOURCE ');
if (source?.revision !== forkRevision || source?.schema !== 'chevie-half-spin-values-v1') {
  throw new Error('Missing pinned reference provenance');
}
const fixture = checkedFixture('half-spin-values.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/half-spin-values.jl',
  mathematicalSource: {
    url: 'https://arxiv.org/abs/math/0307268',
    result:
      'Lusztig, Sections 14.1-14.5: faithful Spin local systems and the partition correspondence',
  },
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'i'],
  conventions:
    'Sparse sorted [integer v exponent, [reduced rational coordinate of 1, reduced rational coordinate of i]] terms modulo Phi_4=X^2+1, omitting zeros. All indices are zero based. Orientation 0 retains the first spin weight; orientation 1 retains the second. The central generator omega is the second fundamental coweight and z is the vector fundamental coweight. The actual integral weight lattice determines whether the killed element is omega or z*omega, and hence the retained faithful phase. Component linear characters inflate from the adjoint quotient; the unique extra character has z acting as -1. Its traces on 1,z are degree,-degree, with zero on noncentral classes. D4 kernel-preserving involutions use an exact paired-root relabeling to a canonical SO coset with the identical ambient Frobenius. Weighted Dynkin diagrams pull geometric classes back to their original Spin-cover partitions and class order. Row parameters use the canonical transported Weyl-coset convention. Direct noncanonical source observations are reference-only because that path has missing Springer supports. Complete transported tables and split tables are compared to the literal source after matching entire component-character columns; class sizes, adjoint fusion and ordinary Green recomposition are checked. Kernel-swapping controls are nonintegral on the actual character lattice for every tested odd field, and are outside the value inventory.',
  rejectionCases: oracleRecords(
    'half-spin-values.json',
    'rejectionCases',
    lines,
    'TSCHEVIE_HALF_SPIN_REJECTION ',
  ),
  componentCases: oracleRecords(
    'half-spin-values.json',
    'componentCases',
    lines,
    'TSCHEVIE_HALF_SPIN_COMPONENT ',
  ),
  cases: oracleRecords('half-spin-values.json', 'cases', lines, 'TSCHEVIE_HALF_SPIN_VALUES ', {
    defaults: { cyclotomicOrder: 4, cyclotomicModulus: ['1', '0', '1'] },
  }).map((record) => ({
    ...record,
    cyclotomicOrder: 4,
    cyclotomicModulus: ['1', '0', '1'],
  })),
});
verifyHalfSpinInventory(fixture);
const { cases, componentCases, rejectionCases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/half-spin-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "rejectionCases": [\n${rejectionCases.map((r) => '    ' + JSON.stringify(r)).join(',\n')}\n  ],\n  "componentCases": [\n${componentCases.map((r) => '    ' + JSON.stringify(r)).join(',\n')}\n  ],\n  "cases": [\n${cases.map((r) => '    ' + JSON.stringify(r)).join(',\n')}\n  ]\n}\n`,
);
console.log(
  `Wrote ${cases.length} full half-spin tables, ${componentCases.length} quotient controls and ${rejectionCases.length} kernel-swapping controls`,
);
