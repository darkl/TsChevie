import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

export const repository = resolve(import.meta.dirname, '..');
export function run(command, args, options = {}) {
  return execFileSync(command, args, {
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
    ...options,
  });
}
export async function withInstalledPackage(action) {
  const consumer = await mkdtemp(join(tmpdir(), 'tschevie-consumer-'));
  try {
    const [pack] = JSON.parse(
      run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', consumer], {
        cwd: repository,
      }),
    );
    for (const file of [
      'dist/index.js',
      'dist/index.d.ts',
      'dist/rootdata/index.js',
      'dist/coxeter/index.js',
      'dist/unipotent/index.js',
      'LICENSE',
      'NOTICE',
      'docs/root-data.md',
      'docs/unipotent-data.md',
      'docs/unipotent-characters.md',
      'docs/icc.md',
      'docs/products.md',
      'docs/harish-chandra.md',
      'docs/source-layout.md',
      'docs/oracles.md',
      'docs/green-algorithm.md',
      'LICENSES/Chevie.jl.txt',
      'LICENSES/GenLinearAlgebra.jl.txt',
      'LICENSES/Combinat.jl.txt',
    ]) {
      assert(
        pack.files.some((x) => x.path === file),
        `Package is missing ${file}`,
      );
    }
    assert(
      pack.files.every((x) =>
        /^(dist\/|src\/|LICENSES\/|docs\/(coverage|provenance|green-values|root-data|green-algorithm|unipotent-data|unipotent-characters|icc|products|harish-chandra|source-layout|oracles|testing|even-twisted-d-normalization)\.md$|package\.json$|README\.md$|LICENSE$|NOTICE$)/.test(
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
