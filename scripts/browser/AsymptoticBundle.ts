import assert from 'node:assert/strict';
import { relative, sep } from 'node:path';
import { build } from 'esbuild';
import {
  assertBudget,
  closure,
  contributors,
  namedBundle,
  production,
  sizes,
  transfer,
  type Sizes,
} from './BundleMetrics.ts';

/** Verify the finite kernel and asynchronous J facade in installed browser ESM.
 * Only bundler metadata and compressed bytes are read; no group cells or browser run. */
export async function checkAsymptoticBundle(consumer: string): Promise<void> {
  const forbidden =
    /\/(?:unipotent|green|hecke\/(?:cells|representation|wgraphs))\/|\/hecke\/characters\/(?!products\/TableIndex\.js$)/;
  for (const name of ['tschevie', 'tschevie/hecke/asymptotic']) {
    const kernel = await namedBundle(consumer, name, 'AsymptoticHeckeAlgebra,lusztigHomomorphism');
    assertBudget('Finite J kernel ' + name, kernel.sizes, { raw: 20000, gzip: 6400, brotli: 6200 });
    assert.deepEqual(
      kernel.files.filter((p) => forbidden.test(p)),
      [],
    );
    const result = await build({
      ...production,
      absWorkingDir: consumer,
      splitting: true,
      outdir: 'asymptotic-budget',
      stdin: {
        contents: 'export {asymptoticCharacterTable} from ' + JSON.stringify(name),
        resolveDir: consumer,
        sourcefile: 'j.ts',
      },
    });
    const outputs = Object.entries(result.metafile.outputs);
    const imports = new Map(
      outputs.map(([p, o]) => [
        p,
        o.imports.filter((i) => i.kind !== 'dynamic-import').map((i) => i.path),
      ]),
    );
    const entry = outputs.find(([, o]) => o.entryPoint === 'j.ts');
    assert(entry);
    const initial = closure(entry[0], imports);
    const chunks: Record<string, Sizes> = {};
    for (const output of result.outputFiles) {
      const path = relative(consumer, output.path).split(sep).join('/');
      if (initial.has(path)) {
        chunks[path] = sizes(output.contents);
      }
    }
    const startup = transfer(initial, chunks);
    assertBudget('J factory ' + name, startup, { raw: 18000, gzip: 7300, brotli: 6900 });
    function sources(paths: Set<string>): string[] {
      return [...paths].flatMap((p) => contributors(result.metafile.outputs[p]));
    }
    assert.deepEqual(
      sources(initial).filter((p) => forbidden.test(p)),
      [],
    );
    const table = outputs.find(([, o]) => o.entryPoint?.endsWith('/asymptotic/modules/Table.js'));
    const model = outputs.find(([, o]) => o.entryPoint?.endsWith('/asymptotic/modules/Model.js'));
    assert(table !== undefined && model !== undefined);
    assert(!initial.has(table[0]) && !initial.has(model[0]));
    const characters = closure(table[0], imports);
    assert(!characters.has(model[0]));
    assert.deepEqual(
      sources(characters).filter((p) =>
        /\/hecke\/(?:representation\/(?!Columns\.js$)|wgraphs\/|asymptotic\/modules\/(?:Model|CyclicCell|Specialization)\.js$)/.test(
          p,
        ),
      ),
      [],
    );
    console.log(name, 'finite J kernel', kernel.sizes, 'J factory initial', {
      raw: startup.raw,
      gzip: startup.gzip,
      brotli: startup.brotli,
    });
  }
}
