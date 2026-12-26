import assert from 'node:assert/strict';
import { execFileSync, type ExecFileSyncOptionsWithStringEncoding } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { isJsonObject, parseJson } from '../test/fixtures/JsonValues.ts';

export const repository = resolve(import.meta.dirname, '..');
export interface PackageFile {
  path: string;
  size: number;
  mode: number;
}
export interface PackedPackage {
  filename: string;
  files: PackageFile[];
  size: number;
  unpackedSize: number;
}

/** Run a package tool synchronously and capture its UTF-8 output. */
export function run(
  command: string,
  args: readonly string[],
  options: Omit<ExecFileSyncOptionsWithStringEncoding, 'encoding'> = {},
): string {
  return execFileSync(command, args, {
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
    ...options,
  });
}

function readPack(text: string): PackedPackage {
  const data = parseJson(text);
  assert(Array.isArray(data) && data.length === 1);
  const pack = data[0];
  assert(isJsonObject(pack));
  assert(
    typeof pack.filename === 'string' &&
      typeof pack.size === 'number' &&
      typeof pack.unpackedSize === 'number',
  );
  assert(Array.isArray(pack.files));
  const files = pack.files.map((file): PackageFile => {
    assert(isJsonObject(file));
    assert(
      typeof file.path === 'string' &&
        typeof file.size === 'number' &&
        typeof file.mode === 'number',
    );
    return { path: file.path, size: file.size, mode: file.mode };
  });
  return { filename: pack.filename, size: pack.size, unpackedSize: pack.unpackedSize, files };
}

/** Check the published entry points, notices and exact guide list independently of npm's files field. */
export function checkPackagePaths(paths: readonly string[]): void {
  const required = new Set([
    'package.json',
    'README.md',
    'LICENSE',
    'NOTICE',
    'LICENSES/Chevie.jl.txt',
    'LICENSES/GenLinearAlgebra.jl.txt',
    'LICENSES/Combinat.jl.txt',
    'dist/index.js',
    'dist/index.d.ts',
    'dist/rootdata/index.js',
    'dist/coxeter/index.js',
    'dist/hecke/index.js',
    'dist/hecke/index.d.ts',
    'dist/unipotent/index.js',
    'dist/unipotent/index.d.ts',
    'docs/classical-theory/elliptic-induction.md',
    'docs/classical-theory/exceptional-slots.md',
    'docs/classical-theory/faithful-uniform.md',
    'docs/classical-theory/graph-values.md',
    'docs/classical-theory/halfspin-cores.md',
    'docs/classical-theory/mixtures.md',
    'docs/classical-theory/ordinary-return.md',
    'docs/classical-theory/ordinary-sources.md',
    'docs/classical-theory/orthogonal-graph-pairs.md',
    'docs/classical-theory/relative-signs.md',
    'docs/classical-theory/signed-cuspidal.md',
    'docs/classical-theory/signed-induction.md',
    'docs/classical-theory/spinor-kernel.md',
    'docs/classical-theory/staircase-cores.md',
    'docs/coverage.md',
    'docs/deligne-lusztig.md',
    'docs/domino-spin.md',
    'docs/graph-spin.md',
    'docs/mixed-spin.md',
    'docs/orthogonal-spin-return.md',
    'docs/spin-assembly.md',
    'docs/spin-character-catalog.md',
    'docs/spin-class-catalog.md',
    'docs/spin-class-fusion.md',
    'docs/central-descent.md',
    'docs/half-spin.md',
    'docs/half-spin-classes.md',
    'docs/quadratic-spin.md',
    'docs/even-twisted-d-normalization.md',
    'docs/faithful-spin.md',
    'docs/green-algorithm.md',
    'docs/green-values.md',
    'docs/harish-chandra.md',
    'docs/hecke-f4.md',
    'docs/hecke-schur.md',
    'docs/hecke.md',
    'docs/icc.md',
    'docs/mixed-classes.md',
    'docs/oracles.md',
    'docs/orthogonal-character-values.md',
    'docs/orthogonal-line-polar.md',
    'docs/orthogonal-line-steinberg.md',
    'docs/orthogonal-outer-exchange.md',
    'docs/orthogonal-outer-ordinary.md',
    'docs/orthogonal-polar-duality.md',
    'docs/orthogonal-similitudes.md',
    'docs/outer-cuspidal-frobenius.md',
    'docs/outer-orthogonal-traces.md',
    'docs/even-outer-classes.md',
    'docs/outer-principal-comparison.md',
    'docs/paired-spin.md',
    'docs/products.md',
    'docs/projective-symplectic-classes.md',
    'docs/provenance.md',
    'docs/root-data.md',
    'docs/signed-spin-induction.md',
    'docs/sl3-split-labels.md',
    'docs/so4-class-signs.md',
    'docs/so8-minus-class-columns.md',
    'docs/source-layout.md',
    'docs/sp18-gelfand-graev-ordering.md',
    'docs/spin-local-green.md',
    'docs/split-sl-traces.md',
    'docs/su3-split-labels.md',
    'docs/symbolic-deligne-lusztig.md',
    'docs/symbolic-symplectic.md',
    'docs/symplectic-character-formulas.md',
    'docs/symplectic-gelfand-graev-ordering.md',
    'docs/symplectic-gggr-staircase.md',
    'docs/testing.md',
    'docs/torus-intersection.md',
    'docs/triality-character-values.md',
    'docs/type-a-character-values.md',
    'docs/unipotent-characters.md',
    'docs/unipotent-data.md',
    'docs/unipotent-mixed-values.md',
    'docs/unitary-clifford-traces.md',
  ]);

  const packed = new Set(paths);
  for (const path of required) {
    assert(packed.has(path), `Package is missing ${path}`);
  }
  for (const path of packed) {
    assert(
      required.has(path) || /^(dist|src|LICENSES)\//.test(path),
      `Unexpected package file ${path}`,
    );
  }
}

/** Run a consumer check against a fresh installation of the packed library. */
export async function withInstalledPackage(
  action: (consumer: string, pack: PackedPackage) => void | Promise<void>,
): Promise<void> {
  const consumer = await mkdtemp(join(tmpdir(), 'tschevie-consumer-'));
  try {
    const pack = readPack(
      run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', consumer], {
        cwd: repository,
      }),
    );
    checkPackagePaths(pack.files.map((file) => file.path));
    await writeFile(
      join(consumer, 'package.json'),
      JSON.stringify({ private: true, type: 'module' }),
    );
    run(
      'npm',
      ['install', '--ignore-scripts', '--no-audit', '--no-fund', join(consumer, pack.filename)],
      { cwd: consumer },
    );
    await action(consumer, pack);
  } finally {
    await rm(consumer, { recursive: true, force: true });
  }
}
