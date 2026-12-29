import assert from 'node:assert/strict';
import { assertBudget, namedBundle, namedSplitBundle, transfer } from './BundleMetrics.ts';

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
    const bundle = await namedSplitBundle(consumer, specifier, 'rationalTwistings'),
      { initial, chunks } = bundle,
      cold = bundle.requested('/rootdata/twistings/Construction.js'),
      eagerSources = bundle.sources(initial),
      sources = bundle.sources(cold);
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
