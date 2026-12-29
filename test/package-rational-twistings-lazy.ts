import assert from 'node:assert/strict';
import { registerHooks, type LoadHookSync } from 'node:module';
const loaded = new Set<string>(),
  hook = registerHooks({
    load(url: string, context: Parameters<LoadHookSync>[1], next: Parameters<LoadHookSync>[2]) {
      loaded.add(url);
      return next(url, context);
    },
  });
const { rootdatum, rationalTwistings, diagramTwistings, twistings } = await import(
  'tschevie/rootdata'
);
const spin = diagramTwistings(rootdatum('spin', 8));
assert.equal(spin.size, 6n);
assert.equal(spin.indexOf(spin.entry(3).coset.power(-1)), 5n);
assert.equal(twistings(rootdatum('so', 8)).length, 2);
assert(![...loaded].some((p) => p.includes('/rootdata/twistings/Construction.js')));
assert.deepEqual(
  [...loaded].filter((p) => p.includes('/hecke/')),
  [],
);
const roots = [
    ...Array.from({ length: 9 }, (_, i) => i),
    ...Array.from({ length: 9 }, (_, i) => i + 10),
  ],
  T = await rationalTwistings(rootdatum('gl', 20), roots);
assert.equal(T.quotientOrder, 2n);
assert.equal(T.size, 2n);
assert([...loaded].some((p) => p.includes('/rootdata/twistings/Construction.js')));
assert(![...loaded].some((p) => p.includes('/weyl/cosets/Data.js')));
assert.deepEqual(
  [...loaded].filter((p) =>
    /\/dist\/(?:unipotent|green)\/|\/hecke\/(?:wgraphs|representation|cells)\/|\/hecke\/characters\/(?!products\/TableIndex\.js$)|\/weyl\/(?:ClassicalFactors|ExceptionalFactor|data\/)/.test(
      p,
    ),
  ),
  [],
);
const tori = await rationalTwistings(rootdatum('u', 4), []);
assert.equal(tori.size, 5n);
assert([...loaded].some((p) => p.includes('/weyl/cosets/Data.js')));
assert.deepEqual(
  [...loaded].filter((p) =>
    /\/green\/|\/unipotent\/(?:class-functions|irreducible)\/|\/hecke\/(?:wgraphs|cells)\/|\/hecke\/representation\/(?!Columns\.js$)|\/characters\/(?:e[678]|f4)\//.test(
      p,
    ),
  ),
  [],
);
hook.deregister();
console.log(
  'Installed fixed-subgroup twistings load no character, Green, graph or matrix providers; native torus axes load only on request',
);
