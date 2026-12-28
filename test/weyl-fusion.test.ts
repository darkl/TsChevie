import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import {
  weylCharacterTable,
  weylClassFusion,
  weylSubgroupFusion,
} from '../src/hecke/weyl/index.js';

it('fuses the native A1 times A1 parabolic into A3', async () => {
  const G = await weylCharacterTable(new Coxeter('A', 3));
  const F = await weylSubgroupFusion(G, [0, 2]);
  expect(F.source.factorSizes).toEqual([2n, 2n]);
  expect(F.subgroupIndex).toBe(6n);
  expect(F.images).toEqual([0n, 1n, 1n, 2n]);
  expect(F.simpleRootImages).toEqual([0, 2]);
  for (const [s, image] of F.generatorImages.entries()) {
    const p = G.group.wordtoperm(image);
    for (const [i, r] of F.rootImages.entries()) {
      expect(p[r]).toBe(F.rootImages[F.source.group.permgens[s][i]]);
    }
  }
  for (const c of F.source.columns()) {
    for (const k of [-3, 0, 2, 3, 7]) {
      expect(F.image(F.source.power(c.index, k))).toBe(G.power(F.image(c.index), k));
    }
  }
});

it('preserves long and short reflection-subgroup embeddings in G2', async () => {
  const G = await weylCharacterTable(new Coxeter('G', 2)),
    H = await weylCharacterTable(new Coxeter('A', 2));
  const long = await weylClassFusion(H, G, [0, G.group.permgens[1][0]]);
  const short = await weylClassFusion(H, G, [1, G.group.permgens[0][1]]);
  expect(long.images).toEqual([0n, 2n, 4n]);
  expect(short.images).toEqual([0n, 1n, 4n]);
});

it('retains both D fork orientations in the embedded A3 class fusions', async () => {
  const G = await weylCharacterTable(new Coxeter('D', 4));
  const plus = await weylSubgroupFusion(G, [0, 2, 3]),
    minus = await weylSubgroupFusion(G, [1, 2, 3]);
  const c = plus.source.classIndex({ family: 'A', partition: [4] });
  expect(G.column(plus.image(c)).parameter).toMatchObject({ degeneracy: 0 });
  expect(G.column(minus.image(c)).parameter).toMatchObject({ degeneracy: 1 });
  expect(plus.image(c)).not.toBe(minus.image(c));
});

it('maps selected high-rank parabolic classes without enumerating a group', async () => {
  const G = await weylCharacterTable(new Coxeter('A', 19));
  const roots = [
    ...Array.from({ length: 9 }, (_, i) => i),
    ...Array.from({ length: 9 }, (_, i) => i + 10),
  ];
  const F = await weylSubgroupFusion(G, roots);
  const parts = { family: 'A' as const, partition: [10] };
  const i = F.source.classIndex({
    family: 'product',
    kind: 'class',
    indices: [41n, 41n],
    factors: [parts, parts],
  });
  expect(G.column(F.image(i)).parameter).toEqual({ family: 'A', partition: [10, 10] });
});

it('rejects inconsistent root data and keeps zero-rank and product embeddings exact', async () => {
  const G = await weylCharacterTable(new Coxeter('G', 2)),
    B = await weylCharacterTable(new Coxeter('B', 2));
  await expect(weylClassFusion(B, G, [0, 1])).rejects.toThrow(/Cartan/);
  await expect(weylSubgroupFusion(G, [-1])).rejects.toThrow(RangeError);
  const unit = await weylSubgroupFusion(G, []);
  expect(unit.images).toEqual([0n]);
  expect(unit.subgroupIndex).toBe(12n);
  const P = await weylCharacterTable(
    new Coxeter(blockDiagonal(new Coxeter('D', 4).cartan, new Coxeter('A', 1).cartan)),
  );
  const F = await weylSubgroupFusion(P, [0, 2, 3, 4]);
  for (const c of F.source.columns()) {
    expect(P.column(F.image(c.index)).order).toBe(c.order);
  }
});

it('snapshots mutable root selections before asynchronous loading and visits sparse holes', async () => {
  const G = await weylCharacterTable(new Coxeter('A', 3));
  const selected = [0, 2],
    pending = weylSubgroupFusion(G, selected);
  selected[1] = 1;
  const F = await pending;
  expect(F.source.factorSizes).toEqual([2n, 2n]);
  const roots = [0, 2],
    second = weylClassFusion(F.source, G, roots);
  roots[1] = 1;
  expect((await second).images).toEqual([0n, 1n, 1n, 2n]);
  await expect(weylSubgroupFusion(G, Array<number>(1))).rejects.toThrow(RangeError);
});
