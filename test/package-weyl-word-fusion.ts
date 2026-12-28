import assert from 'node:assert/strict';
import * as root from 'tschevie';
import * as hecke from 'tschevie/hecke';
import * as weyl from 'tschevie/weyl';
import { Coxeter } from 'tschevie/coxeter';
assert.equal(root.weylWordFusion, weyl.weylWordFusion);
assert.equal(hecke.weylWordFusion, weyl.weylWordFusion);
const H = await weyl.weylCharacterTable(new Coxeter('A', 1)),
  G = await weyl.weylCharacterTable(new Coxeter('A', 3)),
  options: weyl.WeylWordFusionOptions = { maximumObjects: 10000n },
  F: weyl.WeylWordFusion = await weyl.weylWordFusion(H, G, [[0, 2]], options),
  common: weyl.WeylClassMap = F;
assert.equal(F.imageOrder, 2n);
assert.equal(F.imageIndex, 12n);
assert.equal(F.kernelOrder, 1n);
assert.deepEqual(common.images, [0n, 2n]);
assert.deepEqual(F.induce(H.constant(1)).values.map(String), ['12', '0', '4', '0', '0']);
assert.equal('simpleRootImages' in F, false);
const old: weyl.WeylClassFusion = await weyl.weylClassFusion(H, G, [0]);
assert.deepEqual(old.simpleRootImages, [0]);
assert.equal(old.subgroupIndex, 12n);
assert.equal(old.induce(H.constant(1)).degree.toBigInt(), 12n);
const S = await weyl.weylCharacterTable(new Coxeter('A', 2)),
  quotient = await weyl.weylWordFusion(S, H, [[0], [0]], { requireInjective: false });
assert.equal(quotient.kernelOrder, 3n);
assert(quotient.induce(S.character(1)).value(0).equals(0));
await assert.rejects(weyl.weylWordFusion(S, H, [[0], [0]]), /kernel|injective/);
console.log(
  'Installed arbitrary word fusion, kernel adjoint, native declarations and old root contracts passed',
);
