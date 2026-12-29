import assert from 'node:assert/strict';
import { assertBudget, namedBundle, namedSplitBundle, transfer } from './BundleMetrics.ts';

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
    const bundle = await namedSplitBundle(consumer, specifier, 'invertHeckeElement'),
      { initial, chunks } = bundle,
      cold = bundle.requested('/inversion/Finite.js'),
      initialSources = bundle.sources(initial);
    assert.deepEqual(
      initialSources.filter((file) => /\/inversion\/(Finite|Budget)\.js$/.test(file)),
      [],
    );
    // Check responses actually reachable by this call, including shared chunks.
    const coldSources = bundle.sources(cold);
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
