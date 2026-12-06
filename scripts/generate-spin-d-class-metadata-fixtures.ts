import {checkedFixture, parseOracleHeader, parseOracleItem} from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; routine tests read the committed metadata.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { repository, run } from './package-consumer.ts';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { verifySpinDClassInventory } from '../test/fixtures/verify-spin-d-class-metadata.ts';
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
      join(repository, 'scripts/oracles/spin-d-class-metadata.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_SPIN_D_CLASS_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) { throw new Error('Missing Julia oracle header'); }
const source = parseOracleHeader('spin-d-class-metadata.json', header.slice(prefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-spin-d-class-metadata-v1') {
  throw new Error('Missing pinned Spin D metadata provenance');
}
const records = (prefix) =>
  lines
    .filter((line) => line.startsWith(prefix))
    .map((line) => parseOracleItem('spin-d-class-metadata.json', 'cases', line.slice(prefix.length)));
const fixture = checkedFixture('spin-d-class-metadata.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel, Frank Luebeck and Goetz Pfeiffer (C) 1994-2001.',
  },
  generator: 'scripts/oracles/spin-d-class-metadata.jl',
  coefficientBasis: ['1', 'i'],
  conventions:
    'All indices are zero based. Geometric component groups and character/class indices remain full before Frobenius descent. SO or PSO local systems inflate into the Clifford basis shared with ICC and values. C4 volume phases are i,-i; even-rank phases are -1,1. Spin D labels are 1,z,omega,z*omega,lift(...), with Id on an uncovered trivial group; half-spin uses 1,z,lift(...) and the PSO quotient labels. Relative characters use preferred source order, including A1 sign/trivial and twisted D extensions; identity relative permutations are omitted. Levi indices are sorted in the input root frame. Faithful series with no attached symbol defect use zero; transported SO defect-two half-spin series retain defect two. The formal catalog uses q=1. Odd-rank Spin faithful characters are fixed at split q=1 mod4 and twisted q=3 mod4; an outer action retains lift-zero rational representatives, not stable-character exponents. Half-spin kernel-preserving D4 twists use exact paired-root and ambient Frobenius transport. Raw native component models remain reference diagnostics where C4 or nonabelian center data disagree; expected characters use independent Clifford normalization. Exact character coordinates are integer strings in the basis (1,i). Metadata generation uses no Green or ICC matrices.',
  cases: records('TSCHEVIE_SPIN_D_CLASS '),
});
verifySpinDClassInventory(fixture);
const { cases, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/spin-d-class-metadata.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact Spin D class metadata cases`);
