import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyICCUnitaryInventory } from '../test/fixtures/verify-icc-unitary.ts';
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
    throw new Error('Unexpected reference revision');
  }

  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/icc-unitary-a.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_ICC_UNITARY_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('icc-unitary-a.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-icc-unitary-a-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_ICC_UNITARY ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('icc-unitary-a.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('icc-unitary-a.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Frank Luebeck & Jean Michel (C) 1992-2001.',
  },
  generator: 'scripts/oracles/icc-unitary-a.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Complete stored unitary type-A ICC P, L and omega, in source Springer-series and relative Weyl-character order. Every index is zero based. Constructor field 1 is the source formal default; explicit fieldBranch selects the Frobenius-stable central-character catalog using gcd(prime-to-p geometric center,q+1). The source quotients each component group when filtering the series. effectiveLocalSystems/effectiveRowNames retain those literal source indices and labels; localSystems/rowNames pull them back to geometric components through the literal character tables and the generator-preserving quotient map. Geometric class data are read before the quotient. Relative Cartan and Frobenius are transported through relativeSimpleRootOrder to the canonical A-chain; raw source matrices and permutation remain recorded. Levi order is raw source order; public subsets are sorted in input-root indices. Matrices come from the active ICCTable implementation; omega is independently recomputed by the exact determinant-twisted Weyl character sum and checked as transpose(P)*L*P. The stored nonprincipal pairing omits Gamma_U=product_(j=m+1..n)(q^j-(-1)^j), where m=n/d. All series are included except explicitly nonprincipal higher-degree controls. Actual root/coroot lattices, ambient Frobenius, central-torus actions and reordered roots are retained. Rank-zero/one aliases are boundary controls, not validation of a nontrivial graph twist. Every Laurent coefficient is canonical exact rational data in (1,zeta3), with sorted exponents and zero terms omitted. sourceCharacteristic records Julia normalizing the requested prime. Numeric samples respect the constructor branch and fixed defining prime. Ordinary tests never run Julia.',
  cases,
});
verifyICCUnitaryInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/icc-unitary-a.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact unitary ICC cases`);
