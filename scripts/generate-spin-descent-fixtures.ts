import { checkedFixture, parseOracleHeader, parseOracleItem } from '../test/fixtures/FixtureIO.ts';
// Explicit pinned Julia export/import. Routine tests read the committed exact JSON.
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { verifySpinDescentInventory } from '../test/fixtures/verify-spin-descent.ts';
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
      join(repository, 'scripts/oracles/spin-descent.jl'),
    ],
    { timeout: 1200000, maxBuffer: 16 * 1024 * 1024 },
  );
}

const lines = output.split(/\r?\n/);
const headerPrefix = 'TSCHEVIE_SPIN_DESCENT_SOURCE ';
const header = lines.find((line) => line.startsWith(headerPrefix));
if (header === undefined) {
  throw new Error('Missing Julia oracle header');
}
const source = parseOracleHeader('spin-descent.json', header.slice(headerPrefix.length));

if (source?.revision !== forkRevision || source?.schema !== 'chevie-spin-descent-v1') {
  throw new Error('Missing pinned oracle provenance');
}

const prefix = 'TSCHEVIE_SPIN_DESCENT ';
const cases = lines
  .filter((line) => line.startsWith(prefix))
  .map((line) => parseOracleItem('spin-descent.json', 'cases', line.slice(prefix.length)));

if (cases.length !== 64) {
  throw new Error('Expected 64 Spin descent cases');
}

const fixture = checkedFixture('spin-descent.json', {
  schema: source.schema,
  status: 'field-parity',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2012. (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001. Twisted type D: (C) Frank Luebeck 1994-2001.',
  },
  generator: 'scripts/oracles/spin-descent.jl',
  parityFields: [
    'simpleRoots',
    'simpleCoroots',
    'frobenius',
    'classes.partition',
    'classes.name',
    'classes.geometricComponent.order',
    'classes.geometricComponent.centerElementOrders with documented exceptions',
    'classes.rationalClassCount with documented exceptions',
  ],
  conventions:
    'Classes follow CHEVIE order, with zero-based indices in consumers. Element-order histograms are sorted [order, multiplicity] pairs of exact integers. geometricComponent uses the split underlying datum before Frobenius filtering; sourceComponent and rationalClassNames are the actual field-selected oracle outputs, retained as reference-only. Independent Clifford and integral-lattice regressions identify the component-center and rational-count discrepancies; verify-spin-descent.ts checks them separately from reliable parity. Rational labels and full component-group isomorphism types are not inferred from matching counts or centers.',
});
verifySpinDescentInventory({ ...fixture, cases });

await writeFile(
  join(repository, 'test/fixtures/oracles/spin-descent.json'),
  `${JSON.stringify(fixture, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} exact Spin descent cases`);
