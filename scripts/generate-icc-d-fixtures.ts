import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyICCDInventory } from '../test/fixtures/verify-icc-d.ts';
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
      join(repository, 'scripts/oracles/icc-d.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_ICC_D_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('icc-d.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-icc-d-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_ICC_D ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => {
    const record = parseOracleItem('icc-d.json', 'cases', line.slice(prefix.length), {
      omitNull: ['rootTransport'],
    });
    if (record.rootTransport === null) {
      delete record.rootTransport;
    }
    return record;
  });
const fixture = checkedFixture('icc-d.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel, Frank Luebeck, Goetz Pfeiffer (C) 1994-2001.',
  },
  generator: 'scripts/oracles/icc-d.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Complete split type-D ICC P, L and omega in source Springer-series and relative-character order. All indices are zero based. P[y,x] is the coefficient of Y_y in X_x. Degenerate Weyl labels retain both + and - entries; relative A1 axes use source order 11,2. The source transition and pairings are literal ICCTable matrices; an independent exact determinant-twisted fake-degree sum verifies transpose(P)*L*P=omega with q^(N+relativeRank-semisimpleRank-b_i-b_j). Geometric Spin and half-spin indices use independently reconstructed Clifford component characters and quotient pullbacks. sourceLocalSystems/sourceRowNames and source component element orders preserve raw Julia diagnostics; they are not geometric component-group claims. Formal constructorField=1 records the full geometric catalog; explicit fields select Frobenius-stable central characters. Split odd-rank Spin has C4 center, giving two versus six series at q=3 versus q=5 in rank five, while the input geometric component stays C4. The reordered D4 SO control uses a declared triality root frame and a certified integral root/coroot isomorphism; the native differently framed Jordan labels remain reference-only metadata. The original roots/coroots and ambient F, central-torus quotient, defining characteristic, all blocks and actual support dimensions are retained. Higher-rank records explicitly select nonprincipal series. Every Laurent coefficient is canonical exact rational data in basis (1,zeta3), with sorted exponents and no zero terms. Numeric samples supplement full coefficient parity and respect the constructor branch. Routine tests never run Julia.',
  cases,
});
verifyICCDInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/icc-d.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact split-D ICC cases`);
