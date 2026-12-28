import assert from 'node:assert/strict';
import { relative, sep } from 'node:path';
import { build } from 'esbuild';
import { closure, contributors, production, sizes, transfer } from './BundleMetrics.ts';

/** Verify that ordinary coset traces load neither matrix providers nor other families. */
export async function checkCosetBundle(consumer: string): Promise<void> {
  const result = await build({
    ...production,
    absWorkingDir: consumer,
    splitting: true,
    outdir: 'coset-budget',
    stdin: {
      contents: "export {weylCosetCharacters} from 'tschevie/weyl'",
      resolveDir: consumer,
      sourcefile: 'coset.ts',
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
  function selected(suffix: string): Set<string> {
    const output = outputs.find(([, o]) => o.entryPoint?.endsWith(suffix));
    assert(output, suffix);
    return closure(output[0], imports);
  }
  function sources(files: Set<string>): string[] {
    return [...files].flatMap((p) => contributors(result.metafile.outputs[p]));
  }
  const initial = selected('coset.ts'),
    startup = transfer(initial, chunks);
  assert(
    startup.raw <= 1024 && startup.gzip <= 600 && startup.brotli <= 500,
    'Preferred coset factory budget',
  );
  assert(
    !sources(initial).some((p) => /\/(?:characters|representation|wgraphs|unipotent)\//.test(p)),
  );
  const classical = new Set([
    ...initial,
    ...selected('/coxeter/Coxeter.js'),
    ...selected('/weyl/WeylCharacterTable.js'),
    ...selected('/cosets/Orbits.js'),
    ...selected('/cosets/Characters.js'),
    ...selected('/weyl/ClassicalFactors.js'),
  ]);
  const inputs = sources(classical);
  assert(!inputs.some((p) => /\/(?:representation|wgraphs)\//.test(p)));
  assert(
    !inputs.some((p) =>
      /\/(?:characters\/(?:e[678]\/|f4\/|G2)|weyl\/data\/|cosets\/Triality\.)/.test(p),
    ),
  );
  const entries: readonly (readonly [string, Set<string>])[] = [
    ['initial', initial],
    ['classical trace cold', classical],
  ];
  const report = Object.fromEntries(
    entries.map(([name, files]) => {
      const cost = transfer(files, chunks);
      return [name, { raw: cost.raw, gzip: cost.gzip, brotli: cost.brotli, requests: files.size }];
    }),
  );
  console.log('Installed preferred coset ESM: no matrix dispatcher on classical trace requests.');
  console.table(report);
}
