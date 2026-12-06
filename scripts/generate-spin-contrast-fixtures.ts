import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit reference-only export. This fixture documents an unsupported field-dependent API branch.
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
    throw new Error('Set CHEVIE_JULIA_PROJECT or pass --from <output>');
  }
  if (run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim() !== forkRevision) {
    throw new Error('Unexpected reference revision');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/twisted-spin-classes.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/),
  prefix = 'TSCHEVIE_SPIN_CONTRAST_SOURCE ';
const header = lines.find((line) => line.startsWith(prefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const provenance = parseOracleHeader('twisted-spin-classes.json', header.slice(prefix.length));
if (
  provenance?.revision !== forkRevision ||
  provenance?.schema !== 'chevie-twisted-spin-class-contrast-v1'
) {
  throw new Error('Missing pinned Spin contrast provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_SPIN_CONTRAST '))
  .map((line) =>
    parseOracleItem(
      'twisted-spin-classes.json',
      'cases',
      line.slice('TSCHEVIE_SPIN_CONTRAST '.length),
    ),
  );
if (cases.length !== 2 || cases[0].fieldSize !== 3 || cases[1].fieldSize !== 9) {
  throw new Error('Expected the q=3 and q=9 Spin-minus cases');
}
const fixture = checkedFixture('twisted-spin-classes.json', {
  schema: provenance.schema,
  status: 'reference-only',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.',
  },
  generator: 'scripts/oracles/twisted-spin-classes.jl',
  conventions:
    'All indices zero based; class and Springer order from UnipotentClasses(rootdatum(Symbol("spin-"),10),3;q). Central phases use minimal exact (order,exponent) pairs. A null defect is absent in the source. Component groups are effective quotients after Frobenius filtering and can depend on q; they are not asserted to be geometric component groups. Rational classes are ordered by geometric class then component Frobenius-class order, with componentLabel from CharTable(AuF or Au) and label from Chevie.Ucl.nameclass. Relative Frobenius permutations act on simple-root indices. This file records an oracle gap, not TypeScript API parity.',
});
await writeFile(
  join(repository, 'test/fixtures/oracles/twisted-spin-classes.json'),
  `${JSON.stringify(fixture, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} reference-only Spin contrast cases`);
