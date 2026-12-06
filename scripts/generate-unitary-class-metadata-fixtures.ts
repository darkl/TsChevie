import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; normal tests use committed exact metadata.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyUnitaryClassInventory } from '../test/fixtures/verify-unitary-class-metadata.ts';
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
      join(repository, 'scripts/oracles/unitary-class-metadata.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_U_CLASS_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('unitary-class-metadata.json', header.slice(prefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-unitary-class-metadata-v1') {
  throw new Error('Missing pinned unitary metadata provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_U_CLASS '))
  .map((line) =>
    parseOracleItem('unitary-class-metadata.json', 'cases', line.slice('TSCHEVIE_U_CLASS '.length)),
  );
const fixture = checkedFixture('unitary-class-metadata.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Frank Luebeck and Jean Michel (C) 1992-2001.',
  },
  generator: 'scripts/oracles/unitary-class-metadata.jl',
  conventions:
    'All indices are zero based. Geometry comes from the underlying split datum and retains its full prime-to-characteristic cyclic component groups. The formal unitary catalog uses q=1, hence graph-fixed central characters. At a finite field, -q acts on the geometric components: stable characters inflate by exact generator values, while rational representatives are powers 0,...,gcd(a,q+1)-1 in C_a/(q+1)C_a. Labels are the effective quotient labels. Local systems follow preferred relative type-A character order and index full geometric component characters; C2 uses sign/trivial character order. Relative Cartan matrices and Frobenius use the canonical A-chain frame, certified against the literal source frame by relativeRootFrames; identity permutations are omitted. Cuspidal Levi indices are sorted in the input root frame. Type-A symbol defect is zero, missing Harish-Chandra correspondence is null. Closure covers point to immediate larger geometric closures. Exact phases use minimal integer order/exponent pairs. Exporting this metadata constructs no Green or ICC matrices.',
  cases,
});
verifyUnitaryClassInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/unitary-class-metadata.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact unitary class metadata cases`);
