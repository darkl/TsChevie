import assert from 'node:assert/strict';
import { registerHooks, type LoadHookSync } from 'node:module';
import type { WeylCosetFusion, WeylRelativeCoset, WeylRelativeGroup } from 'tschevie/weyl';

const loaded = new Set<string>(),
  hook = registerHooks({
    load(url: string, context: Parameters<LoadHookSync>[1], next: Parameters<LoadHookSync>[2]) {
      loaded.add(url);
      return next(url, context);
    },
  });
function requested(path: string): boolean {
  return [...loaded].some((url) => url.endsWith(path));
}
const weyl = await import('tschevie/weyl'),
  { spets, rootdatum } = await import('tschevie/rootdata'),
  { Coxeter } = await import('tschevie/coxeter');
assert(!requested('/relative/Relative.js'));
assert(!requested('/fusion/CosetFusion.js'));
const E: WeylRelativeGroup = await weyl.weylRelativeGroup(new Coxeter('E', 8), [1, 2, 3, 4]),
  G = spets(rootdatum('gl', 4)),
  R: WeylRelativeCoset = await weyl.weylRelativeCoset(G, [0, 2]);
assert.deepEqual(E.group.cartantype, [['F', [3, 2, 1, 0]]]);
assert.deepEqual(R.project([0, ...R.toParent([0])]), [0]);
assert(requested('/relative/Relative.js'));
assert(!requested('/fusion/CosetFusion.js'));
assert(!requested('/cosets/Data.js'));
assert(!requested('/weyl/WeylCharacterTable.js'));
const L = R.subcoset([0]),
  map: WeylCosetFusion = await weyl.weylSubcosetFusion(L);
assert(requested('/fusion/CosetFusion.js'));
assert.deepEqual(
  map.images.map((i) => map.target.column(i).label),
  ['22', '4'],
);
assert.equal(map.inductionCoefficient(1, 3), -1n);
assert.equal(map.inductionValue(1, map.image(0)), 4n);
const split = await map.power(2);
assert.deepEqual(split.twistWord, []);
assert.deepEqual(split.images, split.embedding.images);
assert.deepEqual(
  [...loaded].filter((url) =>
    /\/green\/|\/unipotent\/(?:class-functions|irreducible)\/|\/hecke\/(?:wgraphs|cells)\/|\/hecke\/representation\/(?!Columns\.js$)|\/characters\/(?:e[678]|f4)\/|\/weyl\/data\//.test(
      url,
    ),
  ),
  [],
);
hook.deregister();
const root = await import('tschevie'),
  hecke = await import('tschevie/hecke');
for (const name of [
  'weylCosetFusion',
  'weylSubcosetFusion',
  'weylRelativeGroup',
  'weylRelativeCoset',
] as const) {
  assert.equal(hecke[name], weyl[name]);
  assert.equal(root[name], weyl[name]);
}
console.log(
  'Installed relative groups, rational lifts, signed coset induction and lazy provider boundaries passed',
);
