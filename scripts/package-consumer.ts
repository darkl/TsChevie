import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
  ]);

  // The explicit publishing manifest owns the documentation list.
  const manifest = parseJson(readFileSync(join(repository, 'package.json'), 'utf8'));
  assert(isJsonObject(manifest) && Array.isArray(manifest.files));
  for (const entry of manifest.files) {
    assert(typeof entry === 'string');
    if (entry.startsWith('docs/')) {
      required.add(entry);
    }
  }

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
