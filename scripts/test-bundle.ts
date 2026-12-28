import assert from 'node:assert/strict';
import { mayInitialize } from './browser/ModuleEffects.ts';
import { withInstalledPackage } from './package-consumer.ts';
import { namedBundle, type Sizes } from './browser/BundleMetrics.ts';

assert.equal(mayInitialize('barrel.js', "export * from './provider.js'"), false);
for (const code of [
  'register()',
  'const x = compute()',
  'cache.set(0, 1)',
  'class C {static { setup() }}',
  'class C {static x = compute()}',
]) {
  assert.equal(mayInitialize('effect.js', code), true, code);
}
assert.throws(() => mayInitialize('bare.js', "import './register.js'"), /audit/);

const limits: readonly [string, string, Sizes, RegExp][] = [
  ['tschevie', 'rootdatum', { raw: 26000, gzip: 9000, brotli: 8500 }, /\/(hecke|unipotent)\//],
  [
    'tschevie',
    'HeckeAlgebra',
    { raw: 12000, gzip: 4200, brotli: 4000 },
    /\/(hecke\/characters|unipotent)\//,
  ],
  ['tschevie', 'rootdatum,greenTable', { raw: 295000, gzip: 83000, brotli: 76000 }, /\/hecke\//],
  [
    'tschevie',
    'ordinaryCharacterSelector,ordinarySelectionGroups',
    { raw: 1300000, gzip: 411000, brotli: 365000 },
    /\/hecke\//,
  ],
];

await withInstalledPackage(async (consumer, pack) => {
  console.log('Package bytes', pack.size, 'packed,', pack.unpackedSize, 'unpacked');
  for (const [path, bindings, limit, forbidden] of limits) {
    const { sizes, files } = await namedBundle(consumer, path, bindings);
    console.log(path, bindings, sizes);
    for (const key of ['raw', 'gzip', 'brotli'] as const) {
      assert(sizes[key] <= limit[key], bindings + ' ' + key + ' exceeds ' + limit[key] + ' bytes');
    }
    assert.deepEqual(
      files.filter((file) => forbidden.test(file)),
      [],
      bindings + ' retained unrelated code',
    );
  }
});
