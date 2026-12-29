import assert from 'node:assert/strict';
import { assertBudget, namedBundle } from './browser/BundleMetrics.ts';
import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';

await withInstalledPackage(async (consumer, pack) => {
  await verifyInstalledPackage(consumer, pack, 'test/package-characters.ts');
  for (const name of ['tschevie/characters', 'tschevie']) {
    const bindings = 'ordinaryCharacterTable,ordinaryClassFusion,CyclotomicNumber,Rational';
    const result = await namedBundle(consumer, name, bindings);
    console.log(name, 'supplied character tables', result.sizes);
    assertBudget(name, result.sizes, { raw: 23500, gzip: 7400, brotli: 7050 });
    assert.deepEqual(
      result.files.filter((p) => !/\/dist\/(?:characters|algebra)\//.test(p)),
      [],
      'Ordinary character arithmetic must load independently of family providers',
    );
    assert(
      !result.files.some((p) =>
        /\/(?:MapSearch|PowerSearch|PrimeCharacters|FusionSearch|CyclicRestriction|CyclicSpectrum)\.js$/.test(
          p,
        ),
      ),
      'Search and cyclic restriction must tree-shake away',
    );
    const fusion = ',possibleOrdinaryClassFusions';
    const power = ',possibleOrdinaryPowerMaps';
    const cyclic = ',ordinaryCyclicRestriction';
    for (const [extra, budget] of [
      [fusion, { raw: 30000, gzip: 9500, brotli: 9100 }],
      [power, { raw: 35000, gzip: 11000, brotli: 10700 }],
      [fusion + power, { raw: 38000, gzip: 12000, brotli: 11500 }],
      [cyclic, { raw: 32500, gzip: 10500, brotli: 10100 }],
    ] as const) {
      const search = await namedBundle(consumer, name, bindings + extra);
      console.log(name, extra.slice(1), search.sizes);
      assertBudget(name + extra, search.sizes, budget);
      assert.deepEqual(
        search.files.filter(
          (p) =>
            !(
              /\/dist\/(?:characters|algebra)\//.test(p) ||
              p.endsWith('/dist/coxeter/Computation.js')
            ),
        ),
        [],
        'Search may use the shared resource guard without pulling in Coxeter providers',
      );
      if (extra === cyclic) {
        assert(
          !search.files.some((p) =>
            /\/(?:MapSearch|PowerSearch|PrimeCharacters|FusionSearch)\.js$/.test(p),
          ),
        );
      } else {
        assert(!search.files.some((p) => /\/(?:CyclicRestriction|CyclicSpectrum)\.js$/.test(p)));
      }
      if (extra === fusion) {
        assert(!search.files.some((p) => /\/(?:PrimeCharacters|PowerSearch)\.js$/.test(p)));
      }
      if (extra === power) {
        assert(!search.files.some((p) => p.endsWith('/FusionSearch.js')));
      }
    }
  }
});
