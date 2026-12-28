import assert from 'node:assert/strict';
import { registerHooks, type LoadHookSync } from 'node:module';
const loaded = new Set<string>(),
  hook = registerHooks({
    load(url: string, context: Parameters<LoadHookSync>[1], next: Parameters<LoadHookSync>[2]) {
      loaded.add(url);
      return next(url, context);
    },
  });
const api = await import('tschevie/weyl');
assert.equal(typeof api.weylWordFusion, 'function');
assert(![...loaded].some((p) => /\/fusion\/(WordCertification|WordFusion)\.js$/.test(p)));
const { Coxeter } = await import('tschevie/coxeter'),
  H = await api.weylCharacterTable(new Coxeter('A', 1)),
  G = await api.weylCharacterTable(new Coxeter('A', 3)),
  before = new Set(loaded),
  F = await api.weylWordFusion(H, G, [[0, 2]]);
assert.equal(F.imageIndex, 12n);
assert([...loaded].some((p) => p.endsWith('/fusion/WordCertification.js')));
assert([...loaded].some((p) => p.endsWith('/fusion/WordFusion.js')));
assert.deepEqual(
  [...loaded]
    .filter((p) => !before.has(p))
    .filter((p) =>
      /\/dist\/(?:unipotent|green)\/|\/hecke\/(?:characters|wgraphs|cells|representation)\/|\/weyl\/(?:ClassicalFactors|ExceptionalFactor|data\/|normalizers\/)/.test(
        p,
      ),
    ),
  [],
);
hook.deregister();
console.log(
  'Installed word certification is lazy and loads no additional table, normalizer or representation providers',
);
