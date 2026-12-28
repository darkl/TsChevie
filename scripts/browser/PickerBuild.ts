import { relative, resolve, sep } from 'node:path';
import { build } from 'esbuild';
import { contributors, production, sizes, type Sizes } from './BundleMetrics.ts';

interface Transfer extends Sizes {
  readonly files: readonly string[];
}

export interface BundleReport {
  readonly initial: Transfer;
  readonly lazy: Readonly<Record<string, Transfer>>;
  readonly chunks: Readonly<Record<string, Sizes>>;
}

export interface PickerBuild {
  readonly assets: ReadonlyMap<string, Uint8Array>;
  readonly inputs: ReadonlyMap<string, readonly string[]>;
  readonly report: BundleReport;
}

/** Follow static ESM imports only. Shared dependencies count once per cold selection. */
function closure(entry: string, imports: ReadonlyMap<string, readonly string[]>): Set<string> {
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

function transfer(files: Set<string>, chunks: Readonly<Record<string, Sizes>>): Transfer {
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

/** Build the same public entry in the checkout and in a fresh npm installation. */
export async function buildPicker(consumer: string): Promise<PickerBuild> {
  const outdir = 'browser-dist';
  const result = await build({
    ...production,
    absWorkingDir: consumer,
    stdin: {
      contents: "export * from 'tschevie/ordinary'",
      resolveDir: consumer,
      sourcefile: 'picker.ts',
    },
    outdir,
    entryNames: 'picker',
    chunkNames: 'chunks/[name]-[hash]',
    splitting: true,
  });
  function name(path: string): string {
    return relative(resolve(consumer, outdir), resolve(consumer, path)).split(sep).join('/');
  }
  const assets = new Map<string, Uint8Array>();
  const chunks: Record<string, Sizes> = {};
  for (const { path, contents } of result.outputFiles) {
    const file = name(path);
    assets.set(file, contents);
    chunks[file] = sizes(contents);
  }
  const imports = new Map<string, readonly string[]>();
  const inputs = new Map<string, readonly string[]>();
  const providers = new Map<string, string>();
  for (const [path, output] of Object.entries(result.metafile.outputs)) {
    const file = name(path);
    const children: string[] = [];
    for (const link of output.imports) {
      if (link.external) {
        throw new Error('External import in self-contained picker: ' + link.path);
      }
      if (link.kind !== 'dynamic-import') {
        children.push(name(link.path));
      }
    }
    imports.set(file, children);
    inputs.set(file, contributors(output));
    if (file !== 'picker.js' && output.entryPoint !== undefined) {
      const key = output.entryPoint.split('/selection/')[1]?.replace(/\.js$/, '');
      if (!key || providers.has(key)) {
        throw new Error('Unexpected split point ' + output.entryPoint);
      }
      providers.set(key, file);
    }
  }
  const initial = closure('picker.js', imports);
  const lazy: Record<string, Transfer> = {};
  for (const [key, file] of [...providers].sort()) {
    const loaded = closure(file, imports);
    for (const cached of initial) {
      loaded.delete(cached);
    }
    lazy[key] = transfer(loaded, chunks);
  }
  return { assets, inputs, report: { initial: transfer(initial, chunks), lazy, chunks } };
}

/** Print additional payloads after a cold picker. Different rows can share chunks. */
export function reportSizes(report: BundleReport): void {
  function row({ files, raw, gzip, brotli }: Transfer) {
    return { requests: files.length, raw, gzip, brotli };
  }
  console.log('ES2022 module bytes (gzip 9, Brotli 9). Each provider excludes the initial menu.');
  console.table({
    initial: row(report.initial),
    ...Object.fromEntries(Object.entries(report.lazy).map(([key, t]) => [key, row(t)])),
  });
}
