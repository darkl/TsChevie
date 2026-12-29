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
      !result.files.some((p) => /\/Fusion(?:Search|Domains)\.js$/.test(p)),
      'Search must tree-shake away',
    );
    const search = await namedBundle(consumer, name, bindings + ',possibleOrdinaryClassFusions');
    console.log(name, 'including bounded fusion search', search.sizes);
    assertBudget(name + ' fusion search', search.sizes, { raw: 30000, gzip: 9500, brotli: 9100 });
    assert.deepEqual(
      search.files.filter(
        (p) =>
          !(
            /\/dist\/(?:characters|algebra)\//.test(p) || p.endsWith('/dist/coxeter/Computation.js')
          ),
      ),
      [],
      'Search may use the shared resource guard without pulling in Coxeter providers',
    );
  }
});
