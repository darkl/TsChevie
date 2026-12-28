import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { build, type BuildOptions, type Metafile } from 'esbuild';

export interface Sizes {
  readonly raw: number;
  readonly gzip: number;
  readonly brotli: number;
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
