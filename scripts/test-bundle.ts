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
  budget('GL/U', lazy.Linear, { raw: 175000, gzip: 58000, brotli: 54000 });
  budget('E₈', lazy['exceptional/E8'], { raw: 455000, gzip: 151000, brotli: 144000 });
  assert.equal(
    Object.keys(lazy).length,
    20,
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
  const linear = sources(lazy.Linear.files);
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
