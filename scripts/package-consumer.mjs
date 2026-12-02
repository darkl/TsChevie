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
      'LICENSES/Chevie.jl.txt',
    ]) {
      assert(
        pack.files.some((x) => x.path === file),
        `Package is missing ${file}`,
      );
    }
    assert(
      pack.files.every((x) => !/(node_modules|test\/|Part[1-4]|PartUnipotent|PyCox)/.test(x.path)),
      'Unexpected reference or development files in package',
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
