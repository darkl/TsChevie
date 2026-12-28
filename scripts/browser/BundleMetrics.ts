import assert from 'node:assert/strict';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { build, type BuildOptions, type Metafile } from 'esbuild';

export interface Sizes {
  readonly raw: number;
  readonly gzip: number;
  readonly brotli: number;
}

/** Combined cost of the distinct JavaScript responses needed for an entry. */
export interface Transfer extends Sizes {
  readonly files: readonly string[];
}

/** Follow static ESM imports only. Shared dependencies count once per cold selection. */
export function closure(
  entry: string,
  imports: ReadonlyMap<string, readonly string[]>,
): Set<string> {
  const files = new Set([entry]);
  for (const file of files) {
    const children = imports.get(file);
    if (!children) {
      throw new Error('Unresolved browser chunk ' + file);
    }
    for (const child of children) {
      files.add(child);
    }
  }
  return files;
}

/** Sum independent response sizes over a static closure. */
export function transfer(files: Set<string>, chunks: Readonly<Record<string, Sizes>>): Transfer {
  let raw = 0,
    gzip = 0,
    brotli = 0;
  for (const file of files) {
    raw += chunks[file].raw;
    gzip += chunks[file].gzip;
    brotli += chunks[file].brotli;
  }
  return { raw, gzip, brotli, files: [...files].sort() };
}

export const production = {
  bundle: true,
  format: 'esm',
  target: 'es2022',
  platform: 'browser',
  minify: true,
  treeShaking: true,
  write: false,
  metafile: true,
} as const satisfies BuildOptions;

/** Measure each JavaScript response independently, including any legal comments. */
export function sizes(bytes: Uint8Array): Sizes {
  return {
    raw: bytes.length,
    gzip: gzipSync(bytes, { level: 9 }).length,
    brotli: brotliCompressSync(bytes, {
      params: { [constants.BROTLI_PARAM_QUALITY]: 9 },
    }).length,
  };
}

/** Files that actually contributed bytes to this output, excluding pruned inputs. */
export function contributors(output: Metafile['outputs'][string]): string[] {
  return Object.entries(output.inputs)
    .filter(([, input]) => input.bytesInOutput !== 0)
    .map(([file]) => file);
}

/** Keep the requested exports live in a consumer entry, without bundling a test harness. */
export async function namedBundle(
  consumer: string,
  specifier: string,
  bindings: string,
): Promise<{ sizes: Sizes; files: readonly string[] }> {
  let exports = '*';
  if (bindings !== '*') {
    exports = '{' + bindings + '}';
  }
  const result = await build({
    ...production,
    absWorkingDir: consumer,
    stdin: {
      contents: 'export ' + exports + ' from ' + JSON.stringify(specifier),
      resolveDir: consumer,
      sourcefile: 'app.ts',
    },
  });
  return {
    sizes: sizes(result.outputFiles[0].contents),
    files: contributors(Object.values(result.metafile.outputs)[0]),
  };
}

/** Enforce the same raw and independent-response compression limits in bundle checks. */
export function assertBudget(label: string, actual: Sizes, limit: Sizes): void {
  for (const key of ['raw', 'gzip', 'brotli'] as const) {
    assert(
      actual[key] <= limit[key],
      label + ' ' + key + ' exceeds ' + limit[key] + ' bytes, measured ' + actual[key],
    );
  }
}
