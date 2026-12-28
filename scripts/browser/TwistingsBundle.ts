import assert from 'node:assert/strict';
import { relative, sep } from 'node:path';
import { build } from 'esbuild';
import {
  assertBudget,
  closure,
  contributors,
  namedBundle,
  production,
  sizes,
  transfer,
  type Sizes,
} from './BundleMetrics.ts';

/** Root construction and fixed-subgroup twistings retain separate browser closures. */
export async function checkTwistingsBundle(consumer: string): Promise<void> {
  const root = await namedBundle(consumer, 'tschevie', 'rootdatum');
  assertBudget('rootdatum', root.sizes, { raw: 26000, gzip: 9000, brotli: 8500 });
  assert.deepEqual(
    root.files.filter((p) => /\/(?:hecke|unipotent|green)\//.test(p)),
    [],
  );
  console.log('Installed rootdatum', root.sizes);
  for (const specifier of ['tschevie', 'tschevie/rootdata']) {
    const { metafile, outputFiles } = await build({
        ...production,
        absWorkingDir: consumer,
        splitting: true,
        outdir: 'twistings-check',
        stdin: {
          contents: 'export {rationalTwistings} from ' + JSON.stringify(specifier),
          resolveDir: consumer,
          sourcefile: 'twistings.ts',
        },
      }),
      outputs = Object.entries(metafile.outputs),
      imports = new Map(
        outputs.map(([path, output]) => [
          path,
          output.imports.filter((i) => i.kind !== 'dynamic-import').map((i) => i.path),
        ]),
      ),
      chunks: Record<string, Sizes> = {};
    for (const file of outputFiles) {
      chunks[relative(consumer, file.path).split(sep).join('/')] = sizes(file.contents);
    }
    const entry = outputs.find(([, o]) => o.entryPoint === 'twistings.ts'),
      target = outputs.find(([, o]) =>
        o.entryPoint?.endsWith('/rootdata/twistings/Construction.js'),
      );
    assert(entry && target);
    const initial = closure(entry[0], imports),
      cold = new Set([...initial, ...closure(target[0], imports)]),
      eagerSources = [...initial].flatMap((f) => contributors(metafile.outputs[f])),
      sources = [...cold].flatMap((f) => contributors(metafile.outputs[f]));
    assert(!initial.has(target[0]));
    assert.deepEqual(
      eagerSources.filter((p) => p.includes('/hecke/')),
      [],
    );
    assert.deepEqual(
      sources.filter((p) =>
        /\/(?:unipotent|green)\/|\/hecke\/(?:wgraphs|representation|cells)\/|\/hecke\/characters\/(?!products\/TableIndex\.js$)|\/weyl\/(?:ClassicalFactors|ExceptionalFactor|data\/|cosets\/Data\.js)/.test(
          p,
        ),
      ),
      [],
    );
    const { files: initialFiles, ...start } = transfer(initial, chunks),
      { files: coldFiles, ...total } = transfer(cold, chunks);
    console.log(
      specifier,
      'twistings initial',
      initialFiles.length,
      start,
      'fixed-subgroup cold',
      coldFiles.length,
      total,
    );
    assertBudget('Twistings initial', start, { raw: 38000, gzip: 14000, brotli: 13500 });
    assertBudget('Twistings fixed-subgroup cold', total, {
      raw: 80000,
      gzip: 28000,
      brotli: 27000,
    });
  }
}
