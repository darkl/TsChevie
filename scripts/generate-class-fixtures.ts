import { parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit Julia export/import; routine tests read the committed JSON only.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { forkRevision, forkUrl } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';
const from = process.argv.indexOf('--from');
let output;
if (from >= 0) {
  output = await readFile(process.argv[from + 1], 'utf8');
} else {
  const project = process.env.CHEVIE_JULIA_PROJECT;
  if (!project) {
    throw new Error('Set CHEVIE_JULIA_PROJECT to the pinned reference, or use --from <output>');
  }
  if (run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim() !== forkRevision) {
    throw new Error('Unexpected geometric-class reference revision');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/unipotent-classes.jl'),
    ],
    { timeout: 1_200_000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const source = lines.find((line) => line.startsWith('TSCHEVIE_CLASSES_SOURCE '));
if (source === undefined) {
  throw new Error('Missing Julia oracle header');
}
const provenance = parseOracleHeader(
  'unipotent-classes.json',
  source.slice('TSCHEVIE_CLASSES_SOURCE '.length),
);
if (provenance?.revision !== forkRevision || provenance?.schema !== 'chevie-geometric-classes-v1') {
  throw new Error('Missing pinned geometric-class provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_CLASSES '))
  .map((line) =>
    parseOracleItem('unipotent-classes.json', 'cases', line.slice('TSCHEVIE_CLASSES '.length)),
  );
if (cases.length !== 102) {
  throw new Error(`Expected 102 geometric-class cases; received ${cases.length}`);
}
const metadata = {
  schema: 'chevie-geometric-classes-v1',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2012.',
  },
  generator: 'scripts/oracles/unipotent-classes.jl',
  conventions:
    'Geometric classes in Chevie.jl order. Jordan partitions are decreasing. dimension=2*(N-dimBu), where N counts positive roots; componentGroupOrder is the geometric centralizer component group, for the specified root datum and characteristic. Characteristic 0 selects generic data. These are geometric records, not rational class or local-system tables. Every integer is exact.',
};
await writeFile(
  join(repository, 'test/fixtures/oracles/unipotent-classes.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} geometric-class cases`);
