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
    throw new Error('Unexpected classical-class metadata reference revision');
  }
  output = run(
    process.env.JULIA ?? 'julia',
    [
      '--startup-file=no',
      `--project=${resolve(project)}`,
      join(repository, 'scripts/oracles/classical-class-metadata.jl'),
    ],
    { timeout: 1_200_000, maxBuffer: 16 * 1024 * 1024 },
  );
}
const lines = output.split(/\r?\n/);
const source = lines.find((line) => line.startsWith('TSCHEVIE_CLASS_METADATA_SOURCE '));
if (source === undefined) {
  throw new Error('Missing Julia oracle header');
}
const provenance = parseOracleHeader(
  'classical-class-metadata.json',
  source.slice('TSCHEVIE_CLASS_METADATA_SOURCE '.length),
);
if (
  provenance?.revision !== forkRevision ||
  provenance?.schema !== 'chevie-classical-class-metadata-v1'
) {
  throw new Error('Missing pinned classical-class metadata provenance');
}
const cases = lines
  .filter((line) => line.startsWith('TSCHEVIE_CLASS_METADATA '))
  .map((line) =>
    parseOracleItem(
      'classical-class-metadata.json',
      'cases',
      line.slice('TSCHEVIE_CLASS_METADATA '.length),
    ),
  );
if (cases.length !== 58) {
  throw new Error(`Expected 58 classical-class metadata cases; received ${cases.length}`);
}
const metadata = {
  schema: 'chevie-classical-class-metadata-v1',
  source: {
    project: 'Chevie.jl',
    revision: forkRevision,
    url: forkUrl,
    license: 'MIT',
    notice:
      'Copyright (c) 2025 Jean Michel and contributors. Jean Michel & Goetz Pfeiffer (C) 1994-2012. (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.',
  },
  generator: 'scripts/oracles/classical-class-metadata.jl',
  conventions:
    'Classes in CHEVIE order; decreasing Jordan partitions and characteristic-two epsilon-zero parts. Type B in characteristic two uses the symplectic partition through the exceptional isogeny. Closure covers point from a class to the immediate larger closures. All class, component-character, Levi, Springer and Harish-Chandra indices are zero based; a null Harish-Chandra index means no unipotent correspondence. Local systems follow relative Weyl-character order. Central roots of unity use exact minimal (order,exponent) pairs, representing exp(2*pi*i*exponent/order). No numeric approximation or display printer is used.',
};
await writeFile(
  join(repository, 'test/fixtures/oracles/classical-class-metadata.json'),
  `${JSON.stringify(metadata, null, 2).slice(0, -2)},\n  "cases": [\n${cases.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]\n}\n`,
);
console.log(`Wrote ${cases.length} classical-class metadata cases`);
