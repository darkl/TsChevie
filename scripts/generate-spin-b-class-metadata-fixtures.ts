import {checkedFixture, parseOracleHeader, parseOracleItem} from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; routine tests read the committed metadata.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { verifySpinBClassInventory } from '../test/fixtures/verify-spin-b-class-metadata.ts';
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
      join(repository, 'scripts/oracles/spin-b-class-metadata.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_SPIN_B_CLASS_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) { throw new Error('Missing Julia oracle header'); }
const source = parseOracleHeader('spin-b-class-metadata.json', header.slice(prefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-spin-b-class-metadata-v1') {
  throw new Error('Missing pinned Spin B metadata provenance');
}
const records = (prefix) =>
  lines
    .filter((line) => line.startsWith(prefix))
    .map((line) => parseOracleItem('spin-b-class-metadata.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('spin-b-class-metadata.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2012.',
  },
  generator: 'scripts/oracles/spin-b-class-metadata.jl',
  conventions:
    'All indices are zero based. Geometric supports and closures use native Spin order. Nonfaithful characters inflate the SO basis. A surviving Clifford kernel duplicates the SO identity class as 1,z, labels noncentral lifts lift(...), and appends the unique faithful character z=-1. Local systems use the preferred relative Weyl-character order, including the A1 sign/trivial reversal. Relative Cartan matrices retain the source C orientation for kernel-trivial series and B for faithful series. Levi indices are sorted in the caller root frame. Faithful series have symbol defect zero (no defect attached by the source); absent Harish-Chandra correspondence is null. All odd-field component actions are inner, so rational representatives use the same geometric ordinary-class indices and labels at q=1,3,5,9,25. Each source conjugacy-class permutation is matched by every exact component-character value. Reference element orders are diagnostic only: ordinary character parity does not identify the Q8/D8 group structure. No Green or ICC matrices are built by this exporter.',
  oracleGaps: records('TSCHEVIE_SPIN_B_CLASS_GAP '),
  cases: records('TSCHEVIE_SPIN_B_CLASS '),
});
verifySpinBClassInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/spin-b-class-metadata.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact Spin B class metadata cases`);
