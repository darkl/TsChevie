import assert from 'node:assert/strict';
import { assertBudget, namedSplitBundle, transfer } from './BundleMetrics.ts';

/** Verify installed coset trace/table boundaries without running a browser. */
export async function checkCosetBundle(consumer: string): Promise<void> {
  for (const binding of ['weylCosetCharacters', 'weylCosetTable'] as const) {
    const { initial, selected, sources, chunks } = await namedSplitBundle(
        consumer,
        'tschevie/weyl',
        binding,
      ),
      startup = transfer(initial, chunks);
    assert(
      startup.raw <= 1024 && startup.gzip <= 600 && startup.brotli <= 500,
      'Preferred coset factory budget: ' + binding,
    );
    assert(
      !sources(initial).some((p) => /\/(?:characters|representation|wgraphs|unipotent)\//.test(p)),
    );
    const classical = new Set([
      ...initial,
      ...selected('/coxeter/Coxeter.js'),
      ...selected('/weyl/WeylCharacterTable.js'),
      ...selected('/cosets/Orbits.js'),
      ...selected('/cosets/Data.js'),
      ...selected('/cosets/Characters.js'),
      ...selected('/weyl/ClassicalFactors.js'),
    ]);
    let entries: readonly (readonly [string, Set<string>])[] = [
      ['classical trace cold', classical],
    ];
    if (binding === 'weylCosetTable') {
      const shared = selected('/cosets/tables/Table.js');
      entries = [
        [
          '2A table cold',
          new Set([...classical, ...shared, ...selected('/cosets/tables/Ordinary.js')]),
        ],
        [
          '2D table cold',
          new Set([...classical, ...shared, ...selected('/cosets/tables/TwistedD.js')]),
        ],
      ];
      assert(
        !sources(selected('/cosets/tables/Triality.js')).some((p) =>
          p.endsWith('/tables/E6Data.js'),
        ),
      );
      assert(
        !sources(selected('/cosets/tables/E6Data.js')).some((p) =>
          p.endsWith('/tables/TrialityData.js'),
        ),
      );
    }
    for (const [, files] of entries) {
      const inputs = sources(files);
      assert.deepEqual(
        inputs.filter((p) => /\/(?:representation\/(?!Columns\.js$)|wgraphs\/)/.test(p)),
        [],
        'Coset traces may use the pure column helpers, but must not load matrix providers',
      );
      assert(
        !inputs.some((p) =>
          /\/(?:characters\/(?:e[678]\/|f4\/|G2)|weyl\/data\/|cosets\/Triality\.|cosets\/tables\/(?:E6Data|Triality))/.test(
            p,
          ),
        ),
      );
    }
    const reportEntries: readonly (readonly [string, Set<string>])[] = [
      ['initial', initial],
      ...entries,
    ];
    const report = Object.fromEntries(
      reportEntries.map(([name, files]) => {
        const cost = transfer(files, chunks);
        return [
          name,
          { raw: cost.raw, gzip: cost.gzip, brotli: cost.brotli, requests: files.size },
        ];
      }),
    );
    console.log(
      'Installed ' +
        binding +
        ' ESM: no matrix dispatcher or exceptional metadata on classical requests.',
    );
    console.table(report);
  }
}

/** Quotient computations use root data alone, without even the table dispatcher. */
export async function checkNormalizerBundles(consumer: string): Promise<void> {
  for (const [binding, entries] of [
    ['weylSubgroupNormalizer', ['/fusion/Embedding.js', '/normalizers/Normalizer.js']],
    ['weylRelativeCoset', ['/relative/Relative.js']],
  ] as const) {
    const bundle = await namedSplitBundle(consumer, 'tschevie/weyl', binding),
      cold = bundle.requested(...entries),
      { files: initialFiles, ...initial } = transfer(bundle.initial, bundle.chunks),
      { files: coldFiles, ...total } = transfer(cold, bundle.chunks);
    assert.deepEqual(
      bundle
        .sources(bundle.initial)
        .filter((p) =>
          /\/algebra\/|\/coxeter\/(?:Computation|Coxeter|PermutationGroup)\.js$/.test(p),
        ),
      [],
      'Keep arithmetic and group construction behind the lazy entry point',
    );
    assert.deepEqual(
      bundle
        .sources(cold)
        .filter((p) =>
          /\/(?:green|unipotent)\/|\/hecke\/(?:wgraphs|representation|cells|characters)\/|\/weyl\/(?:WeylCharacterTable|ClassicalFactors|ExceptionalFactor|data\/|cosets\/Data\.js)/.test(
            p,
          ),
        ),
      [],
    );
    console.log(binding, 'initial', initialFiles.length, initial, 'cold', coldFiles.length, total);
    assertBudget(binding + ' initial', initial, { raw: 2000, gzip: 1300, brotli: 1200 });
    assertBudget(binding + ' cold', total, { raw: 48000, gzip: 21000, brotli: 20000 });
  }
}
