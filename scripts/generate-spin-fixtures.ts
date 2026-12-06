import { oracleHeaders, oracleRecords } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import. Ordinary tests use the committed JSON only.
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
      join(repository, 'scripts/oracles/spin-class-records.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/),
  prefix = 'TSCHEVIE_SPIN_SOURCE ';
const header = lines.find((s) => s.startsWith(prefix));
const [source] = oracleHeaders('spin-class-records.json', lines, 'TSCHEVIE_SPIN_SOURCE ');
if (source?.revision !== forkRevision || source?.schema !== 'chevie-spin-class-records-v1') {
  throw new Error('Missing pinned oracle provenance');
}
for (const [prefix, file, count, status] of [
  ['TSCHEVIE_SPIN_RECORD ', 'spin-class-records.json', 51, 'field-parity'],
  ['TSCHEVIE_SPIN_FIELD ', 'spin-field-contrast.json', 12, 'reference-only'],
] as const) {
  const cases = oracleRecords(file, 'cases', lines, prefix);
  if (cases.length !== count) {
    throw new Error(`Expected ${count} ${file} cases`);
  }
  const metadata = {
    schema: source.schema,
    status,
    source: {
      project: 'Chevie.jl',
      revision: forkRevision,
      url: forkUrl,
      license: 'MIT',
      notice:
        'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2012. (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001. Twisted type D: (C) Frank Luebeck 1994-2001.',
    },
    generator: 'scripts/oracles/spin-class-records.jl',
    parityFields:
      status === 'field-parity'
        ? [
            'simpleRoots',
            'simpleCoroots',
            'frobenius',
            'classes.partition',
            'classes.name',
            'classes.dimension',
            'classes.dimBu',
            'closureCovers',
            'untwistedComponents.order',
          ]
        : [],
    conventions:
      'All indices are zero based in CHEVIE order. fieldSize=1 is the reference default metadata parameter. Frobenius acts on character rows. sourceComponents records the actual returned groups after isogeny and Frobenius filtering; untwistedComponents records the underlying split datum before Frobenius filtering. These arrays are not interchangeable. Full Springer series and component labels remain reference-only. Odd-rank D Spin components on two distinct odd blocks are C4, whereas the oracle uses C2 x C2; split q=3 regular rational counts consequently also disagree. The field-contrast file records source output, not mathematical expectations. Independent Clifford and integral-lattice regressions supply expectations separately.',
  };
  await writeFile(
    join(repository, 'test/fixtures/oracles', file),
    `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
  );
  console.log(`Wrote ${cases.length} ${status} cases to ${file}`);
}
