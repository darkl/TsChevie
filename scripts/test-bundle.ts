import { buildPicker, reportSizes, type PickerBuild } from './browser/PickerBuild.ts';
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

function budget(label: string, sizes: Sizes, limit: Sizes): void {
  for (const key of ['raw', 'gzip', 'brotli'] as const) {
    assert(
      sizes[key] <= limit[key],
      label + ' ' + key + ' exceeds ' + limit[key] + ' bytes, measured ' + sizes[key],
    );
  }
}

function checkPicker({ report, inputs }: PickerBuild): void {
  const { initial, lazy } = report;
  reportSizes(report);
  budget('Picker', initial, { raw: 18000, gzip: 6400, brotli: 6100 });
  budget('Rational torus', lazy.RationalTorus, { raw: 65000, gzip: 22000, brotli: 21500 });
  budget('GL/U', lazy.Linear, { raw: 135000, gzip: 48000, brotli: 46000 });
  budget('Ree F₄', lazy['exceptional/ReeF4'], { raw: 210000, gzip: 74000, brotli: 70000 });
  budget('E₈', lazy['exceptional/E8'], { raw: 455000, gzip: 151000, brotli: 144000 });
  assert.equal(
    Object.keys(lazy).length,
    21,
    'Each provider and the determinant menu need split points',
  );
  function sources(files: readonly string[]): string[] {
    return files.flatMap((file) => inputs.get(file) ?? []);
  }
  const eager = sources(initial.files);
  assert.deepEqual(
    eager.filter((file) =>
      /\/(hecke|green|classical|exceptional)\/|\/irreducible\/(?!.*\/Fields\.js$)/.test(file),
    ),
    [],
  );
  for (const key of ['Plane', 'exceptional/Suzuki']) {
    const family = sources(lazy[key].files);
    assert.deepEqual(
      family.filter((file) => /(ReeF4|F4Green|G2Provider)/.test(file)),
      [],
    );
    const other = key === 'Plane' ? 'Suzuki' : 'OrthogonalPlane';
    assert(!family.some((file) => file.includes('/torus-families/' + other + '.js')));
  }
  for (const key of ['exceptional/ReeF4', 'exceptional/Tits']) {
    assert.deepEqual(
      sources(lazy[key].files).filter((file) =>
        /ClassProviders|G2Provider|\/UnipotentCharacters\.js/.test(file),
      ),
      [],
    );
  }
  // In characteristic two the selector uses the orthogonal entry with
  // the original Spin target. The odd packets have their own loading path.
  budget('Spin at two', lazy['orthogonal/Values'], { raw: 665000, gzip: 221000, brotli: 210000 });
  budget('Odd Spin', lazy['spin/Catalog'], { raw: 875000, gzip: 295000, brotli: 285000 });
  assert.deepEqual(
    sources(lazy['orthogonal/Values'].files).filter((file) =>
      /\/selection\/spin\/(Catalog|GeneralSpin|RegularSpin|Values)\.js$/.test(file),
    ),
    [],
  );
  for (const key of ['spin/Catalog', 'spin/GeneralSpin', 'spin/RegularSpin']) {
    assert.deepEqual(
      sources(lazy[key].files).filter((file) =>
        /\/selection\/orthogonal\/Values\.js|\/irreducible\/e[678]\/|\/transport\/E7/.test(file),
      ),
      [],
      key + ' loaded another family',
    );
  }
  const linear = sources([...lazy.Linear.files, ...lazy['type-a/Catalog'].files]);
  assert.deepEqual(
    linear.filter((file) =>
      /\/(hecke|exceptional|spin|orthogonal|symplectic)\/|\/irreducible\/(?!type-a\/|CharacterPhases\.js)/.test(
        file,
      ),
    ),
    [],
  );
  for (const [key, transfer] of Object.entries(lazy)) {
    const providers = sources(transfer.files).filter(
      (file) =>
        file.includes('/selection/') &&
        Object.keys(lazy).some((other) => file.endsWith('/selection/' + other + '.js')),
    );
    // Some classical selectors restrict another selector. Independent
    // families must never include one another's entry modules.
    if (
      key.startsWith('exceptional/') ||
      ['Plane', 'Linear', 'RationalTorus', 'triality/Catalog'].includes(key)
    ) {
      assert.equal(providers.length, 1, key + ' retained a second provider');
    }
    assert(
      providers.some((file) => file.endsWith('/selection/' + key + '.js')),
      key + ' provider missing',
    );
    assert.deepEqual(
      sources(transfer.files).filter((file) => file.includes('/hecke/')),
      [],
    );
  }
}

const limits: readonly [string, string, Sizes, RegExp][] = [
  [
    'tschevie',
    'ordinarySelectionGroups',
    { raw: 12500, gzip: 4500, brotli: 4200 },
    /\/(green|hecke|exceptional|classical)\//,
  ],
  ['tschevie', 'greenTable', { raw: 278000, gzip: 77000, brotli: 70000 }, /\/hecke\//],
  ['tschevie', 'rootdatum', { raw: 26000, gzip: 9000, brotli: 8500 }, /\/(hecke|unipotent)\//],
  [
    'tschevie',
    'HeckeAlgebra',
    { raw: 12000, gzip: 4200, brotli: 4000 },
    /\/(hecke\/(characters|wgraphs)|unipotent)\//,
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
  assert(!pack.files.some((file) => file.path.startsWith('browser-dist/')));
  checkPicker(await buildPicker(consumer));
  for (const [path, bindings, limit, forbidden] of limits) {
    const { sizes, files } = await namedBundle(consumer, path, bindings);
    console.log(path, bindings, sizes);
    budget(bindings, sizes, limit);
    assert.deepEqual(
      files.filter((file) => forbidden.test(file)),
      [],
      bindings + ' retained unrelated code',
    );
  }
});
