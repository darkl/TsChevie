import { oracleHeaders, oracleRecords } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import; ordinary tests read committed JSON only.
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
      join(repository, 'scripts/oracles/odd-orthogonal-classes.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/),
  header = lines.find((s) => s.startsWith('TSCHEVIE_ODD_ORTHOGONAL_SOURCE '));
const [source] = oracleHeaders(
  'odd-orthogonal-classes.json',
  lines,
  'TSCHEVIE_ODD_ORTHOGONAL_SOURCE ',
);
if (source?.revision !== forkRevision || source?.schema !== 'chevie-odd-orthogonal-classes-v1') {
  throw new Error('Missing pinned oracle provenance');
}
for (const [prefix, file, count, status] of [
  ['TSCHEVIE_ODD_ORTHOGONAL ', 'odd-orthogonal-classes.json', 55, 'parity'],
  ['TSCHEVIE_ODD_ISOGENY_INVENTORY ', 'odd-isogeny-inventory.json', 10, 'reference-only'],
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
    generator: 'scripts/oracles/odd-orthogonal-classes.jl',
    conventions:
      'fieldSize=1 is the reference default q parameter for metadata. Exact integral simple roots and coroots distinguish isogenies; Frobenius acts on character rows. Indices are zero based, in CHEVIE class and relative Weyl-character order. Central phases are minimal (order,exponent) pairs. Component invariant factors are null for nonabelian groups. Component character-table entries are exact integer strings in these cases; element orders retain multiplicities. Rational labels use geometric name and component class name in parentheses, omitting a trivial component suffix. Inventory cases are not implementation parity: Spin component structures require independent validation; in particular odd-rank type D regular Spin has cyclic order-four center, whereas this oracle uses A1 x A1.',
  };
  await writeFile(
    join(repository, 'test/fixtures/oracles', file),
    `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
  );
  console.log(`Wrote ${cases.length} ${status} cases to ${file}`);
}
