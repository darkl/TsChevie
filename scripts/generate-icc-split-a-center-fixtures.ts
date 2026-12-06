import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests use committed exact coefficients.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyICCCenterInventory } from '../test/fixtures/verify-icc-split-a-center.ts';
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
      join(repository, 'scripts/oracles/icc-split-a-center.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_ICC_CENTER_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('icc-split-a-center.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-icc-split-a-center-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_ICC_CENTER ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('icc-split-a-center.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('icc-split-a-center.json', {
  schema: source.schema,
  status: 'parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2001.',
  },
  generator: 'scripts/oracles/icc-split-a-center.jl',
  polynomialSchema: 'chevie-exact-laurent-v1',
  coefficientBasis: ['1', 'zeta3'],
  conventions:
    'Full stored split type-A ICC transition and pairings, indexed by each exact source Springer series. series and local-system indices are zero based; seriesCount is the geometric central order after removing the defining-prime part. Source series use prime-power divisor order, then increasing primitive exponent; center 12 has orders 1,2,4,3,6,12. centralCharacter records the source values on the fixed simply connected central generators. scalar[y][x] is the coefficient of Y_y in X_x; rowNames use literal source local-system labels, columnNames use relative Weyl characters. L retains the stored CHEVIE relative-series normalization: its principal series has class sizes. omega includes q^(N+relativeRank-semisimpleRank) and is checked independently by a determinant-twisted Weyl character sum against transpose(scalar)*L*scalar. Metadata is read from every input; literal ICC matrices are cached only for identical ambient N/rank, relative Cartan/character order and support dimensions. All series are included except the explicitly nonprincipal higher-degree controls. Source component-character labels accompany the records to pin quotient reindexing, including the order-two sign/trivial reversal. Complete paired lattices, central actions and reordered simple roots are retained. The fixture retains raw source Levi order; the public Levi subset is normalized to increasing input-root indices. Sorted Laurent exponents use reduced exact rational coordinates in (1,zeta3), omitting zero terms. sourceCharacteristic records any normalization of the requested prime to zero in Julia. Numeric controls keep q-1 divisible by the central-character order and agree with the requested prime when fixed. Ordinary tests never run Julia.',
  cases,
});
verifyICCCenterInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/icc-split-a-center.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((record) => '    ' + JSON.stringify(record)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact split-A center ICC cases`);
