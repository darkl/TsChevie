import { expect, it, vi } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import * as enumeration from '../src/coxeter/WeylEnumeration.js';
import * as api from '../src/hecke/weyl/index.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { rootSubsystem } from '../src/rootdata/RootSubsystem.js';
import { subspets } from '../src/rootdata/RootDatumSubcoset.js';

/** The small independent normalizer is the exact root-set stabilizer, not a class invariant. */
function independent(W: Coxeter, roots: readonly number[]) {
  const R = rootSubsystem(W.datum, roots),
    included = new Set(R.rootInclusion),
    base = new Set(R.simpleRootIndices),
    all = enumeration.enumerateWeylGroup(W.datum).elements;
  return {
    normalizer: all.filter((g) => R.rootInclusion.every((r) => included.has(g.permutation[r]))),
    complement: all.filter((g) => R.simpleRootIndices.every((r) => base.has(g.permutation[r]))),
  };
}
it('computes the based complement and exact quotient for an A1 pair in A3', async () => {
  const W = new Coxeter('A', 3),
    N = await api.weylSubgroupNormalizer(W, [0, 2]);
  expect(N.order).toBe(8n);
  expect(N.quotientOrder).toBe(2n);
  expect(N.isParabolic).toBe(true);
  expect(N.complementGenerators.some((g) => g.simplePermutation.join(',') === '1,0')).toBe(true);
  const exact = independent(W, [0, 2]);
  expect(exact.normalizer).toHaveLength(Number(N.order));
  for (const g of enumeration.enumerateWeylGroup(W.datum).elements) {
    expect(N.contains(g.word)).toBe(
      exact.normalizer.some((n) => n.permutation.join(',') === g.permutation.join(',')),
    );
  }
  for (const g of exact.normalizer) {
    const f = N.decompose(g.word),
      h = f.subgroupWord.flatMap((s) => N.generatorImages[s]);
    expect(W.wordtoperm([...h, ...f.complement.word])).toEqual(g.permutation);
    expect(
      exact.complement.some(
        (c) => c.permutation.join(',') === f.complement.rootPermutation.join(','),
      ),
    ).toBe(true);
  }
});
it('retains the kernel of the action on the subsystem base', async () => {
  const W = new Coxeter('A', 3),
    N = await api.weylSubgroupNormalizer(W, [0]);
  expect(N.quotientOrder).toBe(2n);
  const g = N.complementGenerators.find((g) => g.word.length !== 0);
  expect(g).toBeDefined();
  expect(g?.simplePermutation).toEqual([0]);
  expect(g?.rootPermutation.some((r, i) => r !== i)).toBe(true);
  await expect(api.weylSubgroupNormalizer(W, [0, 2], { maximumObjects: 0 })).rejects.toThrow(
    /maximumObjects/,
  );
});
it('handles a full-rank nonparabolic long-root A2 in G2', async () => {
  const W = new Coxeter('G', 2),
    roots = [0, W.permgens[1][0]],
    N = await api.weylSubgroupNormalizer(W, roots);
  expect(N.subgroup.orderBigInt).toBe(6n);
  expect(N.order).toBe(12n);
  expect(N.quotientOrder).toBe(2n);
  expect(N.isParabolic).toBe(false);
  expect(independent(W, roots).complement).toHaveLength(2);
  expect(N.complementGenerators.some((g) => g.simplePermutation.join(',') === '1,0')).toBe(true);
});
it('uses parabolic galleries rather than ambient enumeration in high rank', async () => {
  const W = new Coxeter('A', 19),
    roots = [
      ...Array.from({ length: 9 }, (_, i) => i),
      ...Array.from({ length: 9 }, (_, i) => i + 10),
    ];
  const spy = vi.spyOn(enumeration, 'enumerateWeylGroup').mockImplementation(() => {
    throw new Error('ambient scan');
  });
  try {
    const N = await api.weylSubgroupNormalizer(W, roots);
    expect(N.quotientOrder).toBe(2n);
    expect(N.order).toBe(N.subgroup.orderBigInt * 2n);
    expect(N.computation.parabolicObjects).toBe(1);
    expect(N.computation.subsystemObjects).toBe(0);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});
it('factors products and keeps rank-zero and empty-root actions faithful', async () => {
  const original = blockDiagonal(new Coxeter('A', 3).cartan, new Coxeter('G', 2).cartan),
    frame = [3, 0, 4, 1, 2],
    W = new Coxeter(frame.map((i) => frame.map((j) => original[i][j]))),
    N = await api.weylSubgroupNormalizer(W, [1, 4, 0]);
  expect(N.quotientOrder).toBe(4n);
  const empty = await api.weylSubgroupNormalizer(W, []);
  expect(empty.order).toBe(W.orderBigInt);
  expect(empty.quotientOrder).toBe(W.orderBigInt);
  expect(empty.complementGenerators.every((g) => g.simplePermutation.length === 0)).toBe(true);
  const unit = await api.weylSubgroupNormalizer(new Coxeter('A', 0), []);
  expect(unit.order).toBe(1n);
  expect(unit.complementGenerators).toEqual([]);
  expect(unit.decompose([]).subgroupWord).toEqual([]);
});

it('computes a large parabolic complement by a root stabilizer chain', async () => {
  const W = new Coxeter('A', 19),
    N = await api.weylSubgroupNormalizer(
      W,
      Array.from({ length: 9 }, (_, i) => i),
    );
  expect(N.quotientOrder).toBe(3628800n);
  expect(N.computation.parabolicObjects).toBe(11);
  expect(N.computation.subsystemObjects).toBe(0);
}, 30000);
it('handles the arbitrary-rank short-root subgroup without enumerating its symmetric quotient', async () => {
  const W = new Coxeter('B', 12),
    orbit = new Set([0]);
  for (const r of orbit) {
    for (const g of W.permgens) {
      orbit.add(g[r]);
    }
  }
  expect(orbit.size).toBe(24);
  const roots = [...orbit].filter((r) => r < W.N),
    N = await api.weylSubgroupNormalizer(W, roots);
  expect(N.subgroup.orderBigInt).toBe(2n ** 12n);
  expect(N.order).toBe(W.orderBigInt);
  expect(N.quotientOrder).toBe(479001600n);
  expect(N.computation.subsystemObjects).toBe(1);
  const reached = new Set([0]);
  for (const g of N.complementGenerators) {
    expect(g.simplePermutation.filter((r, i) => r !== i)).toHaveLength(2);
  }
  for (const i of reached) {
    for (const g of N.complementGenerators) {
      reached.add(g.simplePermutation[i]);
    }
  }
  expect(reached.size).toBe(12);
}, 30000);
it('transports arbitrary ordered positive and negative bases and certifies conjugation', async () => {
  const W = new Coxeter('A', 4),
    G = await api.weylCharacterTable(W),
    H = await api.weylCharacterTable(new Coxeter(blockDiagonal([[2]], [[2]]))),
    p = W.wordtoperm([0, 1, 2, 3, 0]),
    roots = [p[2], p[0]],
    F = await api.weylClassFusion(H, G, roots),
    N = await api.weylNormalizer(F);
  expect(N.simpleRootImages).toEqual(roots);
  expect(roots.some((r) => r >= W.N)).toBe(true);
  expect(N.quotientOrder).toBe(2n);
  expect(N.isParabolic).toBe(true);
  const standard = N.standardParabolic;
  expect(standard).toBeDefined();
  if (standard === undefined) {
    throw new Error('Missing parabolic transporter');
  }
  const transported = W.wordtoperm(standard.transporter),
    R = rootSubsystem(W.datum, roots),
    target = rootSubsystem(W.datum, standard.simpleRootIndices);
  expect(R.rootInclusion.map((r) => transported[r]).sort((a, b) => a - b)).toEqual(
    [...target.rootInclusion].sort((a, b) => a - b),
  );
  for (const c of N.complementGenerators) {
    expect(c.simplePermutation).toEqual([1, 0]);
    const conjugated = N.conjugate([0], c.word),
      image = F.imageWord(conjugated),
      direct = [...c.word].reverse().concat(F.generatorImages[0], c.word);
    expect(W.wordtoperm(image)).toEqual(W.wordtoperm(direct));
    const factor = N.decompose([...F.generatorImages[0], ...c.word]);
    expect(factor.subgroupWord).toEqual([0]);
    expect(factor.complement.rootPermutation).toEqual(c.rootPermutation);
  }
});
it('validates bounds, root snapshots, subcoset ownership and outside words', async () => {
  const W = new Coxeter('A', 3),
    selected = [0, 2],
    pending = api.weylSubgroupNormalizer(W, selected);
  selected[1] = 1;
  const N = await pending;
  expect(N.simpleRootImages).toEqual([0, 2]);
  const embedded = subspets(W.datum, [2, 0]),
    actual = await api.weylSubgroupNormalizer(W, embedded);
  expect(actual.simpleRootImages).toEqual([2, 0]);
  expect(actual.order).toBe(N.order);
  await expect(api.weylSubgroupNormalizer(new Coxeter('B', 3), embedded)).rejects.toThrow(/parent/);
  expect(N.contains([1])).toBe(false);
  expect(() => N.project([1])).toThrow(/normalize/);
  expect(() => N.conjugate([0], [1])).toThrow(/normalizer/);
  expect(() => N.contains(Array<number>(1))).toThrow(/indices/);
  await expect(api.weylSubgroupNormalizer(W, Array<number>(1))).rejects.toThrow(RangeError);
  await expect(api.weylSubgroupNormalizer(W, [0], { maximumOperations: 0 })).rejects.toThrow(
    /maximumOperations/,
  );
  await expect(api.weylSubgroupNormalizer(W, [0], { maximumObjects: -1 })).rejects.toThrow(
    /nonnegative/,
  );
  await expect(api.weylSubgroupNormalizer(W, [0], { maximumOperations: 1.5 })).rejects.toThrow(
    /safe integer/,
  );
  expect(Object.isFrozen(N)).toBe(true);
  expect(N.complementGenerators.every(Object.isFrozen)).toBe(true);
});

it('preserves both native split D labels through the actual B/D normalizer action', async () => {
  const G = await api.weylCharacterTable(new Coxeter('B', 4)),
    H = await api.weylCharacterTable(new Coxeter('D', 4)),
    frame = G.group.cartantype[0][1],
    roots = [G.group.permgens[frame[0]][frame[1]], ...frame.slice(1)],
    F = await api.weylClassFusion(H, G, roots),
    N = await api.weylNormalizer(F);
  expect(N.quotientOrder).toBe(2n);
  const c = N.complementGenerators.find((g) => g.simplePermutation[0] === 1);
  expect(c).toBeDefined();
  if (c === undefined) {
    throw new Error('Missing native D fork involution');
  }
  expect(c.simplePermutation).toEqual([1, 0, 2, 3]);
  for (const degeneracy of [0, 1] as const) {
    const a = H.column(H.classIndex({ family: 'D', bipartition: [[4], []], degeneracy })),
      b = H.classOf(N.conjugate(a.word, c.word));
    expect(H.column(b).parameter).toEqual({
      family: 'D',
      bipartition: [[4], []],
      degeneracy: 1 - degeneracy,
    });
    expect(F.image(a.index)).toBe(F.image(b));
  }
});
it('gives a quotient homomorphism on actual noncommuting normalizer words', async () => {
  const W = new Coxeter('F', 4),
    N = await api.weylSubgroupNormalizer(W, [0, 1, 8, 15]),
    words = N.normalizerGenerators;
  expect(
    N.complementGenerators.some((a) =>
      N.complementGenerators.some(
        (b) =>
          W.wordtoperm([...a.word, ...b.word]).join(',') !==
          W.wordtoperm([...b.word, ...a.word]).join(','),
      ),
    ),
  ).toBe(true);
  for (const a of words) {
    for (const b of words) {
      const left = N.project([...a, ...b]),
        right = [...N.project(a).word, ...N.project(b).word];
      expect(left.rootPermutation).toEqual(W.wordtoperm(right));
      for (const s of N.subgroup.rank) {
        const direct = [...a, ...b].reverse().concat(N.generatorImages[s], a, b);
        expect(
          W.wordtoperm(N.conjugate([s], [...a, ...b]).flatMap((i) => N.generatorImages[i])),
        ).toEqual(W.wordtoperm(direct));
      }
    }
  }
});
