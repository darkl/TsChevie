import { checkWordFusionBundle } from './browser/WordFusionBundle.ts';
import { checkTwistingsBundle } from './browser/TwistingsBundle.ts';
import { checkInverseBundle } from './browser/InverseBundle.ts';
import { checkAsymptoticBundle } from './browser/AsymptoticBundle.ts';
import { checkWeylBundle } from './browser/WeylBundle.ts';
import { buildPicker, reportSizes, type PickerBuild } from './browser/PickerBuild.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { mayInitialize } from './browser/ModuleEffects.ts';
import { repository, withInstalledPackage, type PackedPackage } from './package-consumer.ts';
import { build } from 'esbuild';
import {
  assertBudget as budget,
  closure,
  production,
  contributors,
  namedBundle,
  sizes,
  transfer,
  type Sizes,
} from './browser/BundleMetrics.ts';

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

function checkPicker({ report, inputs }: PickerBuild): void {
  const { initial, lazy } = report;
  reportSizes(report);
  budget('Picker', initial, { raw: 17000, gzip: 5600, brotli: 5500 });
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
    sources(lazy.RationalTorus.files).filter((file) =>
      /\/rootdata\/(?:RootDatum|TwistedRootData|SplitRootData)/.test(file),
    ),
    [],
    'A torus action only needs matrix validation',
  );
  assert.deepEqual(
    [...inputs.values()]
      .flat()
      .filter((file) => /\/(?:twistings\/Diagram|coxeter\/PermutationIndex)\.js$/.test(file)),
    [],
    'Ordinary selectors use fixed embeddings, never the diagram catalog',
  );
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

/** All literal payloads must survive packing, once each. Compare the bytes
 * inside the template literals independently of the TypeScript emit layout. */
function checkPackedGraphs(consumer: string, pack: PackedPackage): void {
  const blocks = pack.files.filter(({ path }) =>
    /\/hecke\/wgraphs\/e8\/data\d+\/Block\d+\./.test(path),
  );
  const paths = new Set(blocks.map(({ path }) => path));
  const installed = join(consumer, 'node_modules/tschevie');
  function literals(file: string): string[] {
    const contents = readFileSync(file, 'utf8');
    assert(contents.includes('LICENSES/Chevie.jl.txt'));
    return [...contents.matchAll(/export const row(\d+)(?:: string)? = `([^`]+)`;/g)].map(
      ([, row, data]) => row + '=' + data.replace(/\s/g, ''),
    );
  }
  let rows = 0;
  for (const { path } of blocks) {
    assert(path.startsWith('dist/'), 'Duplicate source payload in ' + path);
    assert(!path.endsWith('.map'));
    assert(!readFileSync(join(installed, path), 'utf8').includes('sourceMappingURL='));
    if (path.endsWith('.js')) {
      assert(paths.has(path.replace(/\.js$/, '.d.ts')));
      const data = literals(join(installed, path));
      assert.deepEqual(
        data,
        literals(join(repository, path.replace(/^dist\//, 'src/').replace(/\.js$/, '.ts'))),
      );
      rows += data.length;
    }
  }
  assert.equal(rows, 65);
  assert.equal(blocks.length, 84);
  console.log(
    'E8 W-graphs',
    rows,
    'literals,',
    blocks.reduce((n, x) => n + x.size, 0),
    'unpacked bytes including declarations',
  );
}

/** The synchronous catalog must shake out every E7 and E8 graph. With splitting
 * enabled, each literal and its dual must live in one lazy entry only. */
async function checkGraphSplit(consumer: string): Promise<void> {
  const block = /\/wgraphs\/(e7|e8)\/(?:data\d+\/)?Block(\d+)\.js$/;
  const sync = await namedBundle(consumer, 'tschevie/hecke', 'irreducibleWGraph');
  assert(!sync.files.some((path) => block.test(path)));
  for (const binding of [
    'spechtRepresentation',
    'bipartitionRepresentation',
    'evenSignedRepresentation',
  ]) {
    const model = await namedBundle(consumer, 'tschevie/hecke', binding);
    assert(!model.files.some((path) => path.includes('/wgraphs/')));
  }
  await checkGraphEntry(consumer, block, 'tschevie/hecke', false);
  for (const name of ['tschevie', 'tschevie/hecke', 'tschevie/hecke/representation']) {
    await checkGraphEntry(consumer, block, name, true);
  }
  console.log('E7 and E8 W-graph data isolated in 6 and 42 independent lazy entries');
}

async function checkGraphEntry(
  consumer: string,
  block: RegExp,
  name: string,
  dispatcher: boolean,
): Promise<void> {
  const binding = dispatcher ? 'heckeRepresentation' : 'loadIrreducibleWGraph';
  const { metafile, outputFiles } = await build({
    ...production,
    absWorkingDir: consumer,
    stdin: {
      contents: 'export {' + binding + '} from ' + JSON.stringify(name),
      resolveDir: consumer,
      sourcefile: 'graphs.ts',
    },
    splitting: true,
    outdir: 'graph-check',
  });
  const outputs = Object.entries(metafile.outputs);
  const lazy = outputs.flatMap(([, out]) =>
    out.imports.filter((item) => item.kind === 'dynamic-import').map((item) => item.path),
  );
  const blocks: string[] = [];
  // A named dispatcher import also excludes both small synchronous catalogs.
  // Check all static dependencies, including shared chunks.
  const imports = new Map(
    outputs.map(([path, output]) => [
      path,
      output.imports.filter((i) => i.kind !== 'dynamic-import').map((i) => i.path),
    ]),
  );
  const entry = outputs.find(([, out]) => out.entryPoint === 'graphs.ts');
  assert(entry);
  const initial = closure(entry[0], imports);
  for (const path of initial) {
    const output = metafile.outputs[path];
    assert.deepEqual(
      contributors(output).filter(
        (file) =>
          block.test(file) ||
          (dispatcher && /\/wgraphs\/(F4Data|E6Data|Catalog|LazyCatalog|e7\/|e8\/)/.test(file)) ||
          (dispatcher && /\/representation\/exceptional\/(G2|F4|F4Data)\.js$/.test(file)),
      ),
      [],
    );
  }
  const data = new Map<string, string[]>();
  for (const [path, output] of outputs) {
    const files = contributors(output).filter((file) => block.test(file));
    if (files.length !== 0) {
      assert(lazy.includes(path));
      assert.deepEqual(files, [output.entryPoint]);
      assert.equal(output.imports.length, 0);
      const match = block.exec(files[0]);
      assert(match);
      blocks.push(match[1] + '/' + match[2]);
      const filesInFamily = data.get(match[1]) ?? [];
      filesInFamily.push(path);
      data.set(match[1], filesInFamily);
    }
  }
  const expected = [
    ...Array.from({ length: 6 }, (_, i) => 'e7/' + i),
    ...Array.from({ length: 42 }, (_, i) => 'e8/' + i),
  ];
  assert.deepEqual(blocks.sort(), expected.sort());
  if (name === 'tschevie/hecke/representation') {
    const chunks: Record<string, Sizes> = {};
    for (const file of outputFiles) {
      chunks[relative(consumer, file.path).split(sep).join('/')] = sizes(file.contents);
    }
    const { raw, gzip, brotli } = transfer(initial, chunks);
    const start = { raw, gzip, brotli };
    budget('Indexed dispatcher', start, { raw: 525000, gzip: 153000, brotli: 138000 });
    console.log('Indexed dispatcher', start);
    for (const family of ['G2', 'F4']) {
      const formula = outputs.find(([, out]) =>
        out.entryPoint?.endsWith('/representation/exceptional/' + family + '.js'),
      );
      assert(formula, 'Missing independent formula entry for ' + family);
      const paths = new Set([...initial, ...closure(formula[0], imports)]);
      const inputs = [...paths].flatMap((path) => contributors(metafile.outputs[path]));
      const other = family === 'G2' ? 'F4' : 'G2';
      assert(!inputs.some((file) => file.includes('/representation/exceptional/' + other)));
      assert(
        !inputs.some((file) =>
          /\/wgraphs\/(Catalog|LazyCatalog|F4Data|E6Data|e7\/|e8\/)/.test(file),
        ),
      );
      const { files, ...total } = transfer(paths, chunks);
      console.log(family + ' direct formulas, cold load', files.length, 'requests', total);
    }
    const catalog = outputs.find(([, out]) => out.entryPoint?.endsWith('/wgraphs/LazyCatalog.js'));
    assert(catalog);
    const cold = new Set([...initial, ...closure(catalog[0], imports)]);
    for (const [family, paths] of data) {
      const sorted = paths.sort((x, y) => chunks[x].gzip - chunks[y].gzip);
      const largest = sorted[sorted.length - 1];
      const limit =
        family === 'e7'
          ? { raw: 26000, gzip: 8600, brotli: 8400 }
          : { raw: 200000, gzip: 132000, brotli: 132000 };
      for (const file of sorted) {
        budget(family + ' graph block', chunks[file], limit);
      }
      const { files, ...total } = transfer(new Set([...cold, largest]), chunks);
      console.log(
        family,
        'graph block gzip',
        chunks[sorted[0]].gzip,
        'to',
        chunks[largest].gzip,
        'bytes, largest cold load',
        files.length,
        'requests',
        total,
      );
    }
  }
}

const limits: readonly [string, string, Sizes, RegExp][] = [
  [
    'tschevie/hecke',
    'KazhdanLusztigBasis,kazhdanLusztigPolynomial',
    { raw: 26000, gzip: 8200, brotli: 7800 },
    /\/(hecke\/(characters|wgraphs|representation)|unipotent)\//,
  ],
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
  checkPackedGraphs(consumer, pack);
  checkPicker(await buildPicker(consumer));
  await checkWeylBundle(consumer);
  await checkAsymptoticBundle(consumer);
  await checkInverseBundle(consumer);
  await checkWordFusionBundle(consumer);
  await checkTwistingsBundle(consumer);
  await checkGraphSplit(consumer);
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
