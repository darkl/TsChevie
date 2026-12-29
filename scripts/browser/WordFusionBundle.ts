import assert from 'node:assert/strict';
import { assertBudget, namedBundle, namedSplitBundle, transfer } from './BundleMetrics.ts';

/** Check the installed word-map split boundary without building the ordinary picker. */
export async function checkWordFusionBundle(consumer: string): Promise<void> {
  const core = await namedBundle(consumer, 'tschevie', 'HeckeAlgebra');
  assertBudget('HeckeAlgebra', core.sizes, { raw: 12000, gzip: 4200, brotli: 4000 });
  console.log('HeckeAlgebra', core.sizes);
  for (const specifier of ['tschevie', 'tschevie/weyl']) {
    const bundle = await namedSplitBundle(consumer, specifier, 'weylWordFusion'),
      { initial, chunks } = bundle,
      cold = bundle.requested('/fusion/WordCertification.js', '/fusion/WordFusion.js'),
      sources = bundle.sources(cold);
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
