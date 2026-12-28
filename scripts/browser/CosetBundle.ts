import assert from 'node:assert/strict';
import { relative, sep } from 'node:path';
import { build } from 'esbuild';
import { closure, contributors, production, sizes, transfer } from './BundleMetrics.ts';

/** Verify installed coset trace/table boundaries without running a browser. */
export async function checkCosetBundle(consumer: string): Promise<void> {
  for (const binding of ['weylCosetCharacters', 'weylCosetTable'] as const) {
    const result = await build({
      ...production,
      absWorkingDir: consumer,
      splitting: true,
      outdir: 'coset-budget',
      stdin: {
        contents: 'export {' + binding + "} from 'tschevie/weyl'",
        resolveDir: consumer,
        sourcefile: 'coset.ts',
      },
    });
    const outputs = Object.entries(result.metafile.outputs);
    const imports = new Map(
      outputs.map(([p, o]) => [
        p,
        o.imports.filter((i) => i.kind !== 'dynamic-import').map((i) => i.path),
      ]),
    );
    const chunks = Object.fromEntries(
      result.outputFiles.map((o) => [
        relative(consumer, o.path).split(sep).join('/'),
        sizes(o.contents),
      ]),
    );
    function selected(suffix: string): Set<string> {
      const output = outputs.find(([, o]) => o.entryPoint?.endsWith(suffix));
      assert(output, suffix);
      return closure(output[0], imports);
    }
    function sources(files: Set<string>): string[] {
      return [...files].flatMap((p) => contributors(result.metafile.outputs[p]));
    }
    const initial = selected('coset.ts'),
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
