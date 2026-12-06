import {checkedFixture, parseOracleHeader, parseOracleItem} from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { verifyICCTwistedDInventory } from '../test/fixtures/verify-icc-twisted-d.ts';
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
      join(repository, 'scripts/oracles/icc-twisted-d.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_ICC_TD_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) { throw new Error('Missing Julia oracle header'); }
const source = parseOracleHeader('icc-twisted-d.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-icc-twisted-d-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_ICC_TD ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => {
    const record = parseOracleItem('icc-twisted-d.json', 'cases', line.slice(prefix.length));
    if (record.rootTransport === null) {
      delete record.rootTransport;
    }
    return record;
  });
const fixture = checkedFixture('icc-twisted-d.json', {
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
  generator: 'scripts/oracles/icc-twisted-d.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Order-two type-D ICC P, L and omega in source Springer-series and preferred-extension relative-character order. P[y,x] is the coefficient of Y_y in X_x; all indices are zero based. The principal relative Frobenius swaps the two fork roots. Nonprincipal relative A1 axes use source order 11,2. Literal ICCTable transition and pairing matrices satisfy an independently reconstructed exact determinant-twisted fake-degree omega. Geometric Spin local-system indices use Clifford component groups and SO pullbacks. Raw sourceLocalSystems/sourceRowNames and component element orders remain diagnostics of the reference convention, which can encode C4 as V4 or its effective quotient. The full geometric regular Spin component remains C4 in odd rank and C2 x C2 in even rank. In odd rank the graph action inverts the C4 volume, so faithful phases are stable for q=3 mod 4, giving six versus two series at q=3 versus q=9 in rank five. Formal constructorField=1 is the q=1 stable catalog. Explicit fields fix that catalog branch. The original paired root lattice and ambient Frobenius are preserved, including central tori and central inversion. Higher-rank records explicitly select nonprincipal series. Every polynomial is canonical exact Laurent data in basis (1,zeta3); numeric values supplement full coefficient parity. Routine tests never run Julia.',
  cases,
});
verifyICCTwistedDInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/icc-twisted-d.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact order-two D ICC cases`);
