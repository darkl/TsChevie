import { oracleRecords, parseOracleHeader, requiredFixture } from '../test/fixtures/FixtureIO.ts';
import type { JsonValue } from '../test/fixtures/JsonValues.ts';
import { isJsonObject } from '../test/fixtures/JsonValues.ts';
import type { BaselineCase } from '../test/fixtures/verify.ts';
// This explicit command runs the pinned Julia exporter or imports its saved output.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { canonicalPolynomial, type CanonicalPolynomialInput } from '../test/fixtures/canonical.ts';
import { forkRevision, forkUrl, revision } from '../test/fixtures/verify.ts';
import { repository, run } from './package-consumer.ts';
const jobs = [
  ['TSCHEVIE_GREEN ', 'type-a.json', 112, 'Q'],
  ['TSCHEVIE_A_FAMILY ', 'type-a-higher.json', 6, 'Q'],
  ['TSCHEVIE_BC ', 'classical-bc.json', 55, 'Q'],
  ['TSCHEVIE_BC_HIGHER ', 'classical-bc-higher.json', 10, 'Q'],
  ['TSCHEVIE_D ', 'classical-d.json', 42, 'Q'],
  ['TSCHEVIE_G2 ', 'g2-good.json', 32, 'Q'],
  ['TSCHEVIE_G2_P2 ', 'g2-characteristic2.json', 14, 'Q'],
  ['TSCHEVIE_G2_P3 ', 'g2-characteristic3.json', 8, 'Q(zeta3)'],
] as const;
const referenceFor = (file: string | undefined) =>
  file === 'classical-bc-higher.json' ? forkRevision : revision;
const conventions = {
  'classical-bc-higher.json':
    'Split connected-center B6 and C7 in odd characteristic, from the pinned public MIT fork. The B/C row, Springer, symbol, component-group and rational-class conventions are unchanged. Complete symbolic matrices are primary; q=3,5,27,125 specialize them, with q=125 held out from interpolation.',
  'type-a.json':
    'Split connected-center type A. Rows: symmetric-group partitions in increasing lexicographic order; Green rows are torus cycle types. Columns: geometric Jordan partitions. All indices zero based.',
  'type-a-higher.json':
    'Same type A conventions; complete higher-degree GL9 and PGL10 tables, with no degree cap in the implementation.',
  'classical-bc.json':
    'Split B/C with connected center, odd characteristic. Green rows concatenate generalized Springer series in increasing absolute defect, positive before negative, then signed-cycle bipartitions in the upstream order. Unipotent rows are the upstream two-row symbols. Columns are zero-based (geometric class, component-group conjugacy class); Jordan partitions are normalized decreasingly. Component groups are expanded in upstream generator order, including the Spin quotient convention. Split central tori do not change these values.',
  'classical-d.json':
    'Split type D with connected center, odd characteristic. Green rows: principal type D signed-cycle order, with split indices 0,1, followed by relative type B series in increasing defect. Unipotent rows: defect 0 modulo 4 symbols, with separate periodic indices 0,1. Very-even geometric classes have distinct + and - labels; the + class corresponds to Springer index 1-(rank/2 mod 2). Columns use zero-based upstream class/component indices. Jordan partitions are decreasing. Split central tori leave values unchanged.',
  'g2-good.json':
    'Split G2, p>3. Green rows: six Weyl classes then the cuspidal series. Unipotent rows: upstream ten-character Harish-Chandra order. Columns: upstream class/component pairs. For q congruent to -1 mod 3, the documented negative cuspidal Frobenius trace is applied before Fourier transformation.',
  'g2-characteristic2.json':
    'Split G2, characteristic 2. Green Springer ranks 2,0,0; upstream ten-character unipotent order and eight rational class columns. The documented subregular cuspidal trace changes sign for q congruent to -1 mod 3; the regular C2 row is unchanged.',
  'g2-characteristic3.json':
    'Split G2, characteristic 3. Green Springer ranks 2,0,0,0; upstream ten-character unipotent order and nine rational class columns. The source C3 generator is zeta3; coefficients use the basis (1,zeta3), with zeta3^2+zeta3+1=0.',
};
function stable(value: JsonValue): JsonValue {
  if (Array.isArray(value)) {
    return value.map(stable);
  }
  if (isJsonObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, stable(value[key])]),
    );
  }
  return value;
}
export async function writeOracleFixtures(
  output: string,
  { only }: { readonly only?: string | undefined } = {},
): Promise<void> {
  if (only && !jobs.some(([, file]) => file === only)) {
    throw new Error('Unknown fixture target: ' + only);
  }
  const provenance = output
    .split(/\r?\n/)
    .find((line: string) => line.startsWith('TSCHEVIE_FIXTURE_SOURCE '));
  const reference = parseOracleHeader(
    'type-a.json',
    requiredFixture(provenance).slice('TSCHEVIE_FIXTURE_SOURCE '.length),
  ).revision;
  if (![revision, forkRevision].includes(reference) || (only && referenceFor(only) !== reference)) {
    throw new Error('Fixture output lacks the required pinned reference provenance header');
  }
  const directory = join(repository, 'test/fixtures/oracles');
  await mkdir(directory, { recursive: true });
  for (const [prefix, file, count, domain] of jobs) {
    if (referenceFor(file) !== reference || (only && file !== only)) {
      continue;
    }
    const cases: BaselineCase[] = oracleRecords(file, 'cases', output, prefix);
    if (cases.length !== count) {
      throw new Error(`${file}: expected ${count} cases, received ${cases.length}`);
    }
    for (const e of cases) {
      if (e.fieldSize === 'symbolic') {
        for (const kind of ['green', 'unipotent'] as const) {
          e[kind] = e[kind].map((row: CanonicalPolynomialInput[]) => row.map(canonicalPolynomial));
        }
        e.classSizes = e.classSizes.map(canonicalPolynomial);
      }
    }
    const metadata = {
      schema: 'chevie-exact-laurent-v1',
      source: {
        project: 'Chevie.jl',
        revision: reference,
        url:
          reference === forkRevision
            ? forkUrl
            : `https://github.com/jmichel7/Chevie.jl/tree/${revision}`,
        license: 'MIT',
        notice:
          file === 'classical-d.json'
            ? 'Copyright (c) 2025 Jean Michel and contributors. Type D source: (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.'
            : 'Copyright (c) 2025 Jean Michel and contributors. B/C source: Jean Michel & Goetz Pfeiffer (C) 1994-2012. G2 source credits Meinolf Geck and Jean Michel.',
      },
      generator:
        reference === forkRevision
          ? 'scripts/oracles/classical-bc-higher.jl'
          : 'scripts/oracles/fixtures.jl',
      coefficientDomain: domain,
      basis: ['1', 'zeta3'],
      relation: 'zeta3^2+zeta3+1=0',
      polynomialEncoding:
        'Each polynomial is an ascending array of [Laurent exponent,a,b] triples in the basis (1,zeta3). Zero terms are omitted; rational coordinates are reduced with positive denominators.',
      conventions: conventions[file],
    };
    const header = JSON.stringify(metadata, null, 2).slice(0, -2);
    await writeFile(
      join(directory, file),
      `${header},\n  "cases": [\n${cases.map((e) => '    ' + JSON.stringify(stable(e))).join(',\n')}\n  ]\n}\n`,
    );
    console.log(
      `Wrote ${file}: ${cases.length} cases, ${cases.filter((e: { fieldSize: string }) => e.fieldSize === 'symbolic').length} symbolic cases`,
    );
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const from = process.argv.indexOf('--from'),
    onlyIndex = process.argv.indexOf('--only');
  let only;
  if (onlyIndex >= 0) {
    only = process.argv[onlyIndex + 1];
  } else {
    only = undefined;
  }
  const expectedRevision = referenceFor(only);
  let output;
  if (from >= 0) {
    output = await readFile(process.argv[from + 1], 'utf8');
  } else {
    const project = process.env.CHEVIE_JULIA_PROJECT;
    if (!project) {
      throw new Error(
        'Set CHEVIE_JULIA_PROJECT to the pinned instantiated Chevie.jl checkout, or use --from <exported-output>',
      );
    }
    const actual = run('git', ['rev-parse', 'HEAD'], { cwd: project }).trim();
    if (actual !== expectedRevision) {
      throw new Error(`Expected reference ${expectedRevision}; received ${actual}`);
    }
    output = run(
      process.env.JULIA ?? 'julia',
      [
        '--startup-file=no',
        `--project=${resolve(project)}`,
        join(
          repository,
          expectedRevision === forkRevision
            ? 'scripts/oracles/classical-bc-higher.jl'
            : 'scripts/oracles/fixtures.jl',
        ),
      ],
      { timeout: 1_200_000, maxBuffer: 128 * 1024 * 1024 },
    );
  }
  await writeOracleFixtures(output, {
    only,
  });
}
