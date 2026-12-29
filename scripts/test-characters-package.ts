import assert from 'node:assert/strict';
import { assertBudget, namedBundle } from './browser/BundleMetrics.ts';
import { withInstalledPackage } from './package-consumer.ts';
import { verifyInstalledPackage } from './test-package.ts';

await withInstalledPackage(async (consumer, pack) => {
  await verifyInstalledPackage(consumer, pack, 'test/package-characters.ts');
  for (const name of ['tschevie/characters', 'tschevie']) {
    const result = await namedBundle(
      consumer,
      name,
      'ordinaryCharacterTable,ordinaryClassFusion,CyclotomicNumber,Rational',
    );
    console.log(name, 'supplied character tables', result.sizes);
    assertBudget(name, result.sizes, { raw: 23500, gzip: 7400, brotli: 7050 });
    assert.deepEqual(
      result.files.filter((p) => !/\/dist\/(?:characters|algebra)\//.test(p)),
      [],
      'Ordinary character arithmetic must load independently of family providers',
    );
  }
});
