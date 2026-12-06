import { oracleHeaders, oracleRecords, readFixture } from '../test/fixtures/FixtureIO.ts';
import type { HigherFixture } from '../test/fixtures/verify-even-twisted-d-higher.ts';
// Explicit Julia generation. Normal tests and CI use the committed certificate.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  verifyHigherCertificate,
  verifyHigherInventory,
} from '../test/fixtures/verify-even-twisted-d-higher.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';
const rankEight = process.argv.includes('--rank-eight');
let profile = { ranks: [6, 7], greenRanks: [7], symbolRanks: [7] };
let outputFile: 'even-twisted-d-higher.json' | 'even-twisted-d-rank-eight.json' =
  'even-twisted-d-higher.json';

if (rankEight) {
  profile = { ranks: [8], greenRanks: [8], symbolRanks: [] };
  outputFile = 'even-twisted-d-rank-eight.json';
}

const from = process.argv.indexOf('--from');
let output;
if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  if (!project || run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim() !== forkRevision) {
    throw new Error('Set CHEVIE_JULIA_PROJECT to the pinned source, or use --from');
  }
  const driver = join(repository, 'scripts/oracles/even-twisted-d-higher.jl');
  const args = ['--startup-file=no', `--project=${resolve(project)}`];

  if (rankEight) {
    args.push(
      '-e',
      'etd_higher_definitions_only=true; include(ARGS[1]); etd_higher_export(stdout;ranks=[8],symbolRanks=[])',
      driver,
    );
  } else {
    args.push(driver);
  }

  output = run(process.env.JULIA ?? 'julia', args, {
    timeout: 1200000,
    maxBuffer: 128 * 1024 * 1024,
  });
}
const lines = output.split(/\r?\n/);

const [source] = oracleHeaders(outputFile, lines, 'TSCHEVIE_EVEN_TD_HIGHER_SOURCE ');
if (source?.revision !== forkRevision || source?.schema !== 'chevie-even-twisted-d-higher-v1') {
  throw new Error('Missing pinned oracle provenance');
}
const fixture: HigherFixture = {
  schema: source.schema,
  status: 'independent-symbolic-normalization-certificate',
  greenSource: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice: '(C) Frank Luebeck 1994-2001. Copyright (c) 2025 Jean Michel and contributors.',
  },
  mathematicalSources: [
    {
      url: 'https://arxiv.org/pdf/2105.00722#page=21',
      result:
        'Geck, Remark 4.12(a): the Hecke trace is the Borel index times the Bruhat intersection divided by the conjugacy-class size; at u=w=1 it is the flag count',
    },
    {
      url: 'https://arxiv.org/abs/0712.2296',
      result:
        'Shoji, Theorem 1.5: almost-character/character-sheaf comparison up to unit scalars; the split assumption in Theorem 6.2 is not applied to nonsplit groups',
    },
    {
      url: 'https://arxiv.org/abs/2403.02434v2',
      result:
        'Hetz Appendix 7.3: Hecke/Bruhat positivity identity; Section 7.6: root-product Bruhat-cell criterion; Geck Proposition 3.9 fixes the standard D4 Levi representative',
    },
    {
      url: 'https://arxiv.org/abs/2408.16960',
      result:
        'Luebeck–Shoji, Theorem 3.2: split-element local-system comparison for classical groups',
    },
  ],
  generator: 'scripts/oracles/even-twisted-d-higher.jl',
  polynomialSchema: 'chevie-exact-half-laurent-v1',
  polynomialVariable: 'v',
  fieldSizeRelation: 'q=v^2',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Sorted sparse [v exponent, reduced rational coordinate of 1, reduced rational coordinate of zeta3] terms; zero terms omitted. Indices are zero based. The variable v satisfies q=v^2; every exponent is even and every zeta3 coordinate is zero. Actual characters use literal defect-two symbols; nonuniform combinations are Fourier rows associated with the oriented defect-four almost symbols, in the source relative B_(rank-4) character order. All actual characters in these cases belong to the real principal B_(rank-1) Hecke series with parameters q^2,q,...,q. Unit comparison scalars are therefore signs. The ordinary decomposition and nonuniform rows form an exact square system. Every mixed sign choice has a strictly negative Hecke/Bruhat polynomial for every q>=2, certified by nonpositive coefficients after q=t+2 and a negative constant. The same rank-parameterized affine reduction constructs both certificates; the verifier caches each Hecke-word/class trace form across sign choices. The remaining global minus vanishes on the regular root-product Bruhat cell, while the global plus gives 2q^rank. Its positive standard D4 Levi projection fixes the rational-class label. No lower-rank sign rule is extrapolated and no source UnipotentValues output is used. Rational and local-system tables are independently recomposed. Integral isogeny controls preserve both Green column bases.',
  cases: oracleRecords(outputFile, 'cases', lines, 'TSCHEVIE_EVEN_TD_HIGHER '),
  greenInputs: oracleRecords(outputFile, 'greenInputs', lines, 'TSCHEVIE_EVEN_TD_HIGHER_GREEN '),
  symbolInputs: oracleRecords(
    outputFile,
    'symbolInputs',
    lines,
    'TSCHEVIE_EVEN_TD_HIGHER_SYMBOLS ',
  ),
};
const green = readFixture(
  'twisted-d-values.json',
  join(repository, 'test/fixtures/oracles/twisted-d-values.json'),
);
if (rankEight) {
  fixture.certificateVariable = 't';
  fixture.certificateRelation = 't=q-2';
  fixture.conventions =
    'Matrices use canonical sorted sparse [v exponent, reduced rational coordinate of 1, reduced rational coordinate of zeta3] terms with q=v^2, even exponents and zero zeta3 coordinates. Indices are zero based. The same sparse format encodes each shifted bound in t=q-2 by doubling its t exponent. Literal actual-character symbols and oriented almost symbols fix row order. The compact certificate has twenty sign variables, ten opposite trace pairs and nineteen forcing steps. Equal bases and opposite coefficient vectors make simultaneous sign reversal a symmetry, so one anchor can be positive. At each step, assuming a fresh sign is negative gives a polynomial upper bound for every remaining assignment: after q=t+2, unassigned coefficients contribute coefficientwise absolute values. Nonpositive coefficients and a negative constant contradict Bruhat positivity for every q>=2. The regular root-product cell separates global plus from global minus. No mask table or machine-word sign encoding is used. Exact ordinary and nonuniform recomposition is checked in both column conventions.';
}

verifyHigherInventory(fixture, green, profile);
for (const entry of fixture.cases) {
  verifyHigherCertificate(entry);
}
const { cases, greenInputs, symbolInputs, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles', outputFile),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ],\n  "greenInputs": [\n${greenInputs.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ],\n  "symbolInputs": [\n${symbolInputs.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log('Wrote exact tables and symbolic certificates to ' + outputFile);
