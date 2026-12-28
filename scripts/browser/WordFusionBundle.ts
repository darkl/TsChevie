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

/** Check the installed word-map split boundary without building the ordinary picker. */
export async function checkWordFusionBundle(consumer: string): Promise<void> {
  const core = await namedBundle(consumer, 'tschevie', 'HeckeAlgebra');
  assertBudget('HeckeAlgebra', core.sizes, { raw: 12000, gzip: 4200, brotli: 4000 });
  console.log('HeckeAlgebra', core.sizes);
  for (const specifier of ['tschevie', 'tschevie/weyl']) {
    const { metafile, outputFiles } = await build({
      ...production,
      absWorkingDir: consumer,
      splitting: true,
      outdir: 'word-fusion-check',
      stdin: {
        contents: 'export {weylWordFusion} from ' + JSON.stringify(specifier),
        resolveDir: consumer,
        sourcefile: 'words.ts',
      },
    });
    const outputs = Object.entries(metafile.outputs),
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
    const entry = outputs.find(([, output]) => output.entryPoint === 'words.ts');
    assert(entry);
    const initial = closure(entry[0], imports),
      cold = new Set(initial);
    for (const module of ['WordCertification', 'WordFusion']) {
      const target = outputs.find(([, output]) =>
        output.entryPoint?.endsWith('/fusion/' + module + '.js'),
      );
      assert(target);
      assert(!initial.has(target[0]));
      for (const path of closure(target[0], imports)) {
        cold.add(path);
      }
    }
    const sources = [...cold].flatMap((file) => contributors(metafile.outputs[file]));
    assert.deepEqual(
      sources.filter((p) =>
        /\/(?:unipotent|green)\/|\/hecke\/(?:characters\/(?!products\/TableIndex\.js$)|wgraphs\/|cells\/|representation\/)|\/weyl\/(?:ClassicalFactors|ExceptionalFactor|data\/|normalizers\/)/.test(
          p,
        ),
      ),
      [],
    );
    const { files: initialFiles, ...start } = transfer(initial, chunks),
      { files: coldFiles, ...total } = transfer(cold, chunks);
    assertBudget('Word fusion initial', start, { raw: 18000, gzip: 7000, brotli: 6500 });
    assertBudget('Word fusion cold', total, { raw: 45000, gzip: 18000, brotli: 17000 });
    console.log(
      specifier,
      'word fusion initial',
      initialFiles.length,
      start,
      'cold',
      coldFiles.length,
      total,
    );
  }
}
