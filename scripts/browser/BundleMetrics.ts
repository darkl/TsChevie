import assert from 'node:assert/strict';
import { relative, sep } from 'node:path';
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

/** Exact static closures in a split installed consumer, with explicit dynamic boundaries. */
interface SplitBundle {
  readonly initial: Set<string>;
  readonly chunks: Readonly<Record<string, Sizes>>;
  /** Resolve a unique split entry and its static imports. */
  selected(suffix: string): Set<string>;
  /** Include the initial response and verify each directly requested lazy entry. */
  requested(...suffixes: string[]): Set<string>;
  /** Only modules contributing live bytes to the selected responses. */
  sources(files: ReadonlySet<string>): string[];
}

/** Model one public import. Every cold path is an explicit union of reachable
 * chunks, so shared files are compressed and counted once per request set. */
export async function namedSplitBundle(
  consumer: string,
  specifier: string,
  binding: string,
): Promise<SplitBundle> {
  const { metafile, outputFiles } = await build({
    ...production,
    absWorkingDir: consumer,
    splitting: true,
    outdir: 'split-check',
    stdin: {
      contents: 'export {' + binding + '} from ' + JSON.stringify(specifier),
      resolveDir: consumer,
      sourcefile: 'consumer.ts',
    },
  });
  const outputs = Object.entries(metafile.outputs),
    imports = new Map(
      outputs.map(([path, o]) => [
        path,
        o.imports.filter((i) => i.kind !== 'dynamic-import').map((i) => i.path),
      ]),
    ),
    chunks: Record<string, Sizes> = {};
  for (const file of outputFiles) {
    chunks[relative(consumer, file.path).split(sep).join('/')] = sizes(file.contents);
  }
  function entry(suffix: string): string {
    const matches = outputs.filter(([, o]) => o.entryPoint?.endsWith(suffix));
    assert.equal(matches.length, 1, binding + ' expected one entry for ' + suffix);
    return matches[0][0];
  }
  const initial = closure(entry('consumer.ts'), imports);
  return {
    initial,
    chunks,
    selected(suffix: string): Set<string> {
      return closure(entry(suffix), imports);
    },
    requested(...suffixes: string[]): Set<string> {
      const result = new Set(initial);
      for (const suffix of suffixes) {
        const target = entry(suffix);
        assert(!initial.has(target), binding + ' eagerly loaded ' + suffix);
        assert(
          [...initial].some((file) =>
            metafile.outputs[file].imports.some(
              (i) => i.kind === 'dynamic-import' && i.path === target,
            ),
          ),
          binding + ' has no direct dynamic import of ' + suffix,
        );
        for (const file of closure(target, imports)) {
          result.add(file);
        }
      }
      return result;
    },
    sources(files: ReadonlySet<string>): string[] {
      return [...files].flatMap((file) => contributors(metafile.outputs[file]));
    },
  };
}
