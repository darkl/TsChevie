import { checkedFixture, oracleHeaders, oracleRecords } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned export. Routine tests use the committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifySpinBValueInventory } from '../test/fixtures/verify-spin-b-values.ts';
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
      join(repository, 'scripts/oracles/spin-b-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_SPIN_B_';

const [source] = oracleHeaders('spin-b-values.json', lines, 'TSCHEVIE_SPIN_B_SOURCE ');
if (source?.revision !== forkRevision || source?.schema !== 'chevie-spin-b-values-v1') {
  throw new Error('Missing pinned reference provenance');
}
const fixture = checkedFixture('spin-b-values.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel & Goetz Pfeiffer (C) 1994-2012. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/spin-b-values.jl',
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
    'Sorted sparse [v exponent, [exact rational coefficient of 1, exact rational coefficient of i]] terms modulo Phi_4=X^2+1; imaginary coordinates vanish in these cases. All class and local-system pairs are zero based. SO component characters precede the unique kernel-faithful character z=-1. Central component classes are 1,z; noncentral classes are the size-two lifts of SO points. Frobenius fixes z and its remaining Clifford sign action is inner, so the normalized component basis and tables are independent of the odd field size. Full literal source tables are compared after matching every component-character column; D8 and Q8 share a character table, so rawSourceElementOrders is recorded separately and is not a geometric specification. Green rows concatenate SO Springer series and faithful series in signed charge order; B1 uses signed identity/reflection class order. Unipotent symbols label the actual characters. All kernel-trivial Green blocks and all unipotent values descend from SO. Both rational-class and local-system matrices are retained, with exact component orthogonality and ordinary Green recomposition checked during export.',
  oracleGaps: oracleRecords('spin-b-values.json', 'oracleGaps', lines, 'TSCHEVIE_SPIN_B_GAP '),
  cases: oracleRecords('spin-b-values.json', 'cases', lines, 'TSCHEVIE_SPIN_B_VALUES ', {
    defaults: { cyclotomicOrder: 4, cyclotomicModulus: ['1', '0', '1'] },
  }).map((record) => ({
    ...record,
    cyclotomicOrder: 4,
    cyclotomicModulus: ['1', '0', '1'],
  })),
});
verifySpinBValueInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/spin-b-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(
  `Wrote ${cases.length} complete Spin B tables and ${fixture.oracleGaps.length} explicit oracle gap`,
);
