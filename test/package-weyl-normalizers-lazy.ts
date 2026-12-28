import assert from 'node:assert/strict';
import { registerHooks, type LoadHookSync } from 'node:module';
const loaded = new Set<string>(),
  hook = registerHooks({
    load(url: string, context: Parameters<LoadHookSync>[1], next: Parameters<LoadHookSync>[2]) {
      loaded.add(url);
      return next(url, context);
    },
  });
const { weylSubgroupNormalizer } = await import('tschevie/weyl');
assert(![...loaded].some((p) => p.includes('/normalizers/Normalizer.js')));
const { Coxeter } = await import('tschevie/coxeter');
const N = await weylSubgroupNormalizer(new Coxeter('A', 19), [
  ...Array.from({ length: 9 }, (_, i) => i),
  ...Array.from({ length: 9 }, (_, i) => i + 10),
]);
assert.equal(N.quotientOrder, 2n);
assert([...loaded].some((p) => p.includes('/normalizers/Normalizer.js')));
assert.deepEqual(
  [...loaded].filter((p) =>
    /\/dist\/(?:unipotent|green)\/|\/hecke\/(?:wgraphs|representation|cells)\/|\/hecke\/characters\/(?!products\/TableIndex\.js$)|\/weyl\/(?:ClassicalFactors|ExceptionalFactor|data\/)/.test(
      p,
    ),
  ),
  [],
);
hook.deregister();
console.log(
  'Installed normalizers are lazy and load no character, model, Green or ordinary-selector providers',
);
