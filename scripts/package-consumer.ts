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
    for (const file of [
      'dist/index.js',
      'dist/index.d.ts',
      'dist/rootdata/index.js',
      'dist/coxeter/index.js',
      'dist/hecke/index.js',
      'dist/hecke/index.d.ts',
      'dist/unipotent/index.js',
      'LICENSE',
      'NOTICE',
      'docs/root-data.md',
      'docs/mixed-classes.md',
      'docs/torus-intersection.md',
      'docs/unipotent-data.md',
      'docs/unipotent-characters.md',
      'docs/unipotent-mixed-values.md',
      'docs/symplectic-character-formulas.md',
      'docs/symplectic-gelfand-graev-ordering.md',
      'docs/sp18-gelfand-graev-ordering.md',
      'docs/symplectic-gggr-staircase.md',
      'docs/orthogonal-character-values.md',
      'docs/outer-orthogonal-traces.md',
      'docs/outer-principal-comparison.md',
      'docs/outer-cuspidal-frobenius.md',
      'docs/orthogonal-similitudes.md',
      'docs/orthogonal-line-steinberg.md',
      'docs/orthogonal-line-polar.md',
      'docs/orthogonal-polar-duality.md',
      'docs/orthogonal-outer-exchange.md',
      'docs/orthogonal-outer-ordinary.md',
      'docs/faithful-spin.md',
      'docs/signed-spin-induction.md',
      'docs/paired-spin.md',
      'docs/classical-theory/signed-induction.md',
      'docs/classical-theory/elliptic-induction.md',
      'docs/classical-theory/faithful-uniform.md',
      'docs/classical-theory/spinor-kernel.md',
      'docs/triality-character-values.md',
      'docs/type-a-character-values.md',
      'docs/split-sl-traces.md',
      'docs/sl3-split-labels.md',
      'docs/su3-split-labels.md',
      'docs/so4-class-signs.md',
      'docs/so8-minus-class-columns.md',
      'docs/unitary-clifford-traces.md',
      'docs/icc.md',
      'docs/products.md',
      'docs/harish-chandra.md',
      'docs/deligne-lusztig.md',
      'docs/symbolic-deligne-lusztig.md',
      'docs/symbolic-symplectic.md',
      'docs/projective-symplectic-classes.md',
      'docs/hecke.md',
      'docs/hecke-f4.md',
      'docs/hecke-schur.md',
      'docs/source-layout.md',
      'docs/oracles.md',
      'docs/green-algorithm.md',
      'LICENSES/Chevie.jl.txt',
      'LICENSES/GenLinearAlgebra.jl.txt',
      'LICENSES/Combinat.jl.txt',
    ] as const) {
      assert(
        pack.files.some((x) => x.path === file),
        `Package is missing ${file}`,
      );
    }
    assert(
      pack.files.every((x) =>
        /^(dist\/|src\/|LICENSES\/|docs\/(coverage|provenance|green-values|root-data|mixed-classes|torus-intersection|green-algorithm|unipotent-data|unipotent-characters|unipotent-mixed-values|symplectic-character-formulas|symplectic-gelfand-graev-ordering|sp18-gelfand-graev-ordering|symplectic-gggr-staircase|orthogonal-character-values|outer-orthogonal-traces|outer-principal-comparison|outer-cuspidal-frobenius|orthogonal-similitudes|orthogonal-line-steinberg|orthogonal-line-polar|orthogonal-polar-duality|orthogonal-outer-exchange|orthogonal-outer-ordinary|faithful-spin|signed-spin-induction|paired-spin|classical-theory\/(faithful-uniform|spinor-kernel|signed-induction|elliptic-induction)|triality-character-values|type-a-character-values|split-sl-traces|sl3-split-labels|su3-split-labels|so4-class-signs|so8-minus-class-columns|unitary-clifford-traces|icc|products|harish-chandra|deligne-lusztig|symbolic-deligne-lusztig|symbolic-symplectic|projective-symplectic-classes|hecke|hecke-f4|hecke-schur|source-layout|oracles|testing|even-twisted-d-normalization)\.md$|package\.json$|README\.md$|LICENSE$|NOTICE$)/.test(
          x.path,
        ),
      ),
      'Unexpected file outside the package allowlist',
    );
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
