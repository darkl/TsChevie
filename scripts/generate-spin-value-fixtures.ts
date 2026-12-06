import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit reference export. Routine tests consume committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifySpinValueInventory } from '../test/fixtures/verify-spin-values.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';
const from = process.argv.indexOf('--from');
let output;
if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  if (!project) {
    throw new Error('Set CHEVIE_JULIA_PROJECT or use --from');
  }
  if (run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim() !== forkRevision) {
    throw new Error('Unexpected source revision');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/spin-values.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_SPIN_VALUES_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('spin-values.json', header.slice(headerPrefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-spin-values-v1') {
  throw new Error('Missing pinned reference provenance');
}
const prefix = 'TSCHEVIE_SPIN_VALUES ';
const componentPrefix = 'TSCHEVIE_SPIN_COMPONENT ';
const fixture = checkedFixture('spin-values.json', {
  schema: source.schema,
  status: 'center-corrected-reconstruction',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  generator: 'scripts/oracles/spin-values.jl',
  mathematicalSources: [
    {
      url: 'https://www.numdam.org/article/PMIHES_1966__30__115_0.pdf',
      result: 'Springer, Theorem 4.11: the regular component is the center',
    },
    {
      url: 'https://arxiv.org/abs/math/0307268',
      result:
        'Lusztig, Sections 14.1-14.5: faithful Spin local systems and partition correspondence',
    },
  ],
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'i'],
  conventions:
    'Sorted sparse [v exponent, [rational coefficient of 1, rational coefficient of i]] terms modulo Phi_4=X^2+1. Split inputs use an explicit identity coset in Julia to apply q-power filtering of central characters. Local Green kernels and Springer supports use the pinned source; component characters are reconstructed from the Clifford central extension, correcting the known C4/V4 discrepancy. Indices are zero based. SO characters come first, then kernel-faithful characters distinguished by their value on omega. Component class representatives are 1,z,omega,z*omega at the center and canonical SO lifts elsewhere. Noncentral classes have size two; Frobenius outer branches retain the positive lift of each SO point. Regular classes are checked independently against the integral center and its full q*diagram action. Every unipotent value and every kernel-trivial Green block descends from SO; ordinary Green rows also descend from the adjoint table. Reliable literal source class tables are compared only after their entire retained character table matches the reconstructed component model. Raw source regular component diagnostics are reference-only.',
  componentCases: lines
    .filter((line) => line.startsWith(componentPrefix))
    .map((line) =>
      parseOracleItem('spin-values.json', 'componentCases', line.slice(componentPrefix.length)),
    ),
  cases: lines
    .filter((line) => line.startsWith(prefix))
    .map((line) => ({
      ...parseOracleItem('spin-values.json', 'cases', line.slice(prefix.length), {
        defaults: { cyclotomicOrder: 4, cyclotomicModulus: ['1', '0', '1'] },
      }),
      cyclotomicOrder: 4,
      cyclotomicModulus: ['1', '0', '1'],
    })),
});
verifySpinValueInventory(fixture);
const { cases, componentCases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/spin-values.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "componentCases": [\n${componentCases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ],\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(
  `Wrote ${cases.length} full Spin tables and ${componentCases.length} Clifford controls`,
);
