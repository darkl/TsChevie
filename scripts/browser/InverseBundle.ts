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

/** Check the inverse's installed lazy boundary without building the ordinary picker. */
export async function checkInverseBundle(consumer: string): Promise<void> {
  const algebra = await namedBundle(consumer, 'tschevie', 'HeckeAlgebra');
  assertBudget('HeckeAlgebra', algebra.sizes, { raw: 12000, gzip: 4200, brotli: 4000 });
  assert(!algebra.files.some((file) => file.includes('/inversion/')));
  console.log('HeckeAlgebra', algebra.sizes);
  const picker = await namedBundle(consumer, 'tschevie', 'ordinarySelectionGroups');
  assertBudget('Group metadata', picker.sizes, { raw: 12500, gzip: 4500, brotli: 4200 });
  console.log('Group metadata', picker.sizes);
  assert.deepEqual(
    picker.files.filter((file) => /\/(?:hecke|green|exceptional|classical)\//.test(file)),
    [],
  );
  for (const specifier of ['tschevie', 'tschevie/hecke/algebra']) {
    const { metafile, outputFiles } = await build({
      ...production,
      absWorkingDir: consumer,
      stdin: {
        contents: 'export {invertHeckeElement} from ' + JSON.stringify(specifier),
        resolveDir: consumer,
        sourcefile: 'inverse.ts',
      },
      splitting: true,
      outdir: 'inverse-check',
    });
    const outputs = Object.entries(metafile.outputs),
      imports = new Map(
        outputs.map(([path, output]) => [
          path,
          output.imports.filter((item) => item.kind !== 'dynamic-import').map((item) => item.path),
        ]),
      ),
      chunks: Record<string, Sizes> = {};
    for (const file of outputFiles) {
      chunks[relative(consumer, file.path).split(sep).join('/')] = sizes(file.contents);
    }
    const entry = outputs.find(([, output]) => output.entryPoint === 'inverse.ts'),
      finite = outputs.find(([, output]) => output.entryPoint?.endsWith('/inversion/Finite.js'));
    assert(entry && finite);
    const initial = closure(entry[0], imports),
      lazy = closure(finite[0], imports),
      cold = new Set([...initial, ...lazy]);
    assert(!initial.has(finite[0]));
    assert(
      [...initial].some((file) =>
        metafile.outputs[file].imports.some(
          (item) => item.kind === 'dynamic-import' && item.path === finite[0],
        ),
      ),
    );
    const initialSources = [...initial].flatMap((file) => contributors(metafile.outputs[file]));
    assert.deepEqual(
      initialSources.filter((file) => /\/inversion\/(Finite|Budget)\.js$/.test(file)),
      [],
    );
    // Check responses actually reachable by this call, including shared chunks.
    const coldSources = [...cold].flatMap((file) => contributors(metafile.outputs[file]));
    assert.deepEqual(
      coldSources.filter((file) =>
        /\/(?:green|unipotent)\/|\/hecke\/(?:cells|representation|wgraphs)\/|\/hecke\/characters\/(?!products\/TableIndex\.js$)/.test(
          file,
        ),
      ),
      [],
      'Inverse retained unrelated providers',
    );
    const { files: eagerFiles, ...eager } = transfer(initial, chunks),
      { files: coldFiles, ...total } = transfer(cold, chunks);
    assertBudget('Inverse factory', eager, { raw: 13500, gzip: 6000, brotli: 5700 });
    assertBudget('Finite inverse cold', total, { raw: 33000, gzip: 14500, brotli: 13700 });
    console.log(
      specifier,
      'inverse initial',
      eagerFiles.length,
      'responses',
      eager,
      'finite cold',
      coldFiles.length,
      'responses',
      total,
    );
  }
}
