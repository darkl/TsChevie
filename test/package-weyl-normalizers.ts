import assert from 'node:assert/strict';
import * as root from 'tschevie';
import * as hecke from 'tschevie/hecke';
import * as weyl from 'tschevie/weyl';
import { Coxeter } from 'tschevie/coxeter';

assert.equal(root.weylNormalizer, weyl.weylNormalizer);
assert.equal(hecke.weylSubgroupNormalizer, weyl.weylSubgroupNormalizer);
const W = new Coxeter('A', 3),
  options: weyl.WeylNormalizerOptions = { maximumObjects: 10000n },
  N: weyl.WeylNormalizer = await weyl.weylSubgroupNormalizer(W, [0, 2], options);
assert.equal(N.order, 8n);
assert.equal(N.quotientOrder, 2n);
const c = N.complementGenerators[0],
  factor: weyl.WeylNormalizerFactorization = N.decompose([...N.generatorImages[0], ...c.word]);
assert.deepEqual(factor.subgroupWord, [0]);
assert.deepEqual(factor.complement.simplePermutation, [1, 0]);
assert.deepEqual(factor.complement.rootPermutation, c.rootPermutation);
const G = await weyl.weylCharacterTable(W),
  fusion = await weyl.weylSubgroupFusion(G, [0, 2]),
  other = await root.weylNormalizer(fusion);
assert.deepEqual(other.simpleRootImages, N.simpleRootImages);
assert.equal(other.order, N.order);
assert.throws(() => N.project([1]), /normalize/);
await assert.rejects(
  weyl.weylSubgroupNormalizer(W, [0], { maximumOperations: 0 }),
  /maximumOperations/,
);
console.log(
  'Installed reflection normalizers, quotient actions, factorization and declaration contracts passed',
);
