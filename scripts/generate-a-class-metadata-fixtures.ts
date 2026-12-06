import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; normal tests read committed exact metadata.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifyAClassInventory } from '../test/fixtures/verify-a-class-metadata.ts';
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
      join(repository, 'scripts/oracles/split-a-class-metadata.jl'),
    ],
    { timeout: 1200000, maxBuffer: 64 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const prefix = 'TSCHEVIE_A_CLASS_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('split-a-class-metadata.json', header.slice(prefix.length));
if (source?.revision !== forkRevision || source?.schema !== 'chevie-split-a-class-metadata-v1') {
  throw new Error('Missing pinned metadata provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_A_CLASS '))
  .map((line) =>
    parseOracleItem('split-a-class-metadata.json', 'cases', line.slice('TSCHEVIE_A_CLASS '.length)),
  );
const fixture = checkedFixture('split-a-class-metadata.json', {
  schema: source.schema,
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Frank Luebeck and Jean Michel (C) 1992-2001.',
  },
  generator: 'scripts/oracles/split-a-class-metadata.jl',
  conventions:
    'All indices are zero based. Geometric records and formal Springer series use q=1. Local systems follow relative type-A character order; their component characters always index the full geometric cyclic group, with the source A1 sign/trivial order for C2. Field branches inflate effective component characters by exact generator values. Rational pairs record powers of the geometric cyclic generator representing C_a/(q-1)C_a: powers 0,...,gcd(a,q-1)-1, not stable character exponents. Rational labels use the effective quotient class labels. Levi indices are sorted in the input root frame. Missing type-A symbol defect is encoded as zero, and absent Harish-Chandra correspondence as null. Closure covers point to immediate larger closures. Phase pairs are exact minimal order/exponent integers. The exporter constructs class/component metadata without Green or ICC matrices.',
  cases,
});
verifyAClassInventory(fixture);
const { cases: records, ...metadata } = fixture;
await writeFile(
  join(repository, 'test/fixtures/oracles/split-a-class-metadata.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${records.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${records.length} exact split-A class metadata cases`);
