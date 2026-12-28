import assert from 'node:assert/strict';
import { relative, sep } from 'node:path';
import { build } from 'esbuild';
import { closure, contributors, production, sizes, transfer, type Sizes } from './BundleMetrics.ts';

/** Verify installed ordinary-table loading boundaries without running a browser. */
export async function checkWeylBundle(consumer: string): Promise<void> {
  const result = await build({
    ...production,
    absWorkingDir: consumer,
    splitting: true,
    outdir: 'weyl-budget',
    stdin: {
      contents: "export {weylCharacterTable} from 'tschevie/weyl'",
      resolveDir: consumer,
      sourcefile: 'weyl.ts',
    },
  });
  const outputs = Object.entries(result.metafile.outputs);
  const imports = new Map(
    outputs.map(([p, o]) => [
      p,
      o.imports.filter((i) => i.kind !== 'dynamic-import').map((i) => i.path),
    ]),
  );
  const chunks = Object.fromEntries(
    result.outputFiles.map((o) => [
      relative(consumer, o.path).split(sep).join('/'),
      sizes(o.contents),
    ]),
  );
  const entry = outputs.find(([, o]) => o.entryPoint === 'weyl.ts');
  assert(entry);
  const initialFiles = closure(entry[0], imports),
    initial = transfer(initialFiles, chunks);
  for (const [k, limit] of Object.entries({ raw: 12000, gzip: 4300, brotli: 4100 })) {
    assert(initial[k as keyof Sizes] <= limit, 'Ordinary Weyl initial ' + k + ' budget');
  }
  function sources(files: Set<string>): string[] {
    return [...files].flatMap((p) => contributors(result.metafile.outputs[p]));
  }
  assert(
    !sources(initialFiles).some((p) =>
      /\/(?:characters\/(?!products\/TableIndex)|wgraphs\/|ClassicalFactors|ExceptionalFactor|unipotent\/)/.test(
        p,
      ),
    ),
  );
  function selected(suffix: string): Set<string> {
    const output = outputs.find(([, o]) => o.entryPoint?.endsWith(suffix));
    assert(output, suffix);
    return closure(output[0], imports);
  }
  const runtime = selected('/weyl/WeylCharacterTable.js');
  const classical = new Set([
    ...initialFiles,
    ...runtime,
    ...selected('/weyl/ClassicalFactors.js'),
  ]);
  assert(
    !sources(classical).some((p) =>
      /\/(?:characters\/(?:e[678]|f4|G2)|wgraphs\/|weyl\/data\/)/.test(p),
    ),
  );
  function row(files: Set<string>): Sizes & { requests: number } {
    const { raw, gzip, brotli } = transfer(files, chunks);
    return { raw, gzip, brotli, requests: files.size };
  }
  const report: Record<string, Sizes & { requests: number }> = {
    initial: row(initialFiles),
    'classical cold': row(classical),
  };
  const shared = selected('/weyl/ExceptionalFactor.js');
  for (const family of ['G2', 'F4', 'E6', 'E7', 'E8']) {
    const providerPath =
      '/characters/' +
      (family === 'G2' ? '' : family.toLowerCase() + '/') +
      family +
      'CharacterProvider.js';
    const files = new Set([
      ...initialFiles,
      ...runtime,
      ...shared,
      ...selected(providerPath),
      ...selected('/weyl/data/' + family + 'Powers.js'),
    ]);
    const inputs = sources(files);
    assert(!inputs.some((p) => /\/wgraphs\//.test(p)));
    for (const other of ['G2', 'F4', 'E6', 'E7', 'E8'].filter((f) => f !== family)) {
      const source = other === 'G2' ? 'G2Character' : other.toLowerCase() + '/';
      assert(
        !inputs.some(
          (p) =>
            p.includes('/characters/' + source) || p.endsWith('/weyl/data/' + other + 'Powers.js'),
        ),
        family + ' retained ' + other,
      );
    }
    report[family + ' cold'] = row(files);
  }
  console.log(
    'Installed indexed Weyl ESM, raw / gzip 9 / Brotli 9. Cold totals include initial shared bytes.',
  );
  console.table(report);
}
