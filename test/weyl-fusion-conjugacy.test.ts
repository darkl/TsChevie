import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import {
  weylCharacterTable,
  weylClassFusion,
  weylSubgroupFusion,
} from '../src/hecke/weyl/index.js';
import { rootConjugacyClasses, permutationKey } from './fixtures/WeylConjugacy.ts';

function rootOrbit(W: Coxeter, first: number): readonly number[] {
  const roots = [first],
    seen = new Set(roots);
  for (let i = 0; i < roots.length; i++) {
    for (const p of W.permgens) {
      const j = p[roots[i]];
      if (!seen.has(j)) {
        seen.add(j);
        roots.push(j);
      }
    }
  }
  return roots;
}

it.each([
  ['D', 4],
  ['B', 4],
  ['G', 2],
  ['F', 4],
] as const)(
  'checks %s%d parabolic and nonparabolic fusions against actual conjugacy orbits',
  async (type, rank) => {
    const W = new Coxeter(type, rank),
      G = await weylCharacterTable(W),
      classes = rootConjugacyClasses(W, G.columns());
    const generators: (readonly number[])[] = [];
    if (type === 'D') {
      generators.push([0, 2, 3], [1, 2, 3]);
    } else if (type === 'B') {
      generators.push(rootOrbit(W, 1));
    } else if (type === 'G') {
      generators.push([0, W.permgens[1][0]], [1, W.permgens[0][1]]);
    } else {
      generators.push([0, 1, 2], [1, 2, 3], rootOrbit(W, 0));
    }
    for (const roots of generators) {
      const F = await weylSubgroupFusion(G, roots),
        totals = new Map<bigint, bigint>();
      for (const c of F.source.columns()) {
        const image = F.image(c.index),
          word = F.imageWord(c.word),
          target = G.column(image);
        expect(classes.get(permutationKey(W.wordtoperm(word)))).toBe(image);
        for (const s of F.source.group.rank) {
          expect(classes.get(permutationKey(W.wordtoperm(F.imageWord([s, ...c.word, s]))))).toBe(
            image,
          );
        }
        for (const k of [-3, 0, 2, 3, 5]) {
          expect(F.image(F.source.power(c.index, k))).toBe(G.power(image, k));
        }
        expect(target.centralizer % c.centralizer).toBe(0n);
        totals.set(image, (totals.get(image) ?? 0n) + c.classSize);
      }
      for (const [i, size] of totals) {
        expect(size <= G.column(i).classSize).toBe(true);
      }
    }
  },
  20000,
);

it('fuses E7 into E8 and branches the actual reflection representation without group enumeration', async () => {
  const G = await weylCharacterTable(new Coxeter('E', 8)),
    F = await weylSubgroupFusion(G, [0, 1, 2, 3, 4, 5, 6]);
  expect(F.source.family).toBe('E7');
  for (const c of F.source.columns()) {
    for (const k of [2, 3, 5, 7]) {
      expect(F.image(F.source.power(c.index, k))).toBe(G.power(F.image(c.index), k));
    }
  }
  const reflection = G.rowIndex({ family: 'E8', kind: 'character', degree: 8, bInvariant: 1 });
  const small = F.source.rowIndex({ family: 'E7', kind: 'character', degree: 7, bInvariant: 1 });
  expect(
    [...F.restrict(G.character(reflection)).decompose()].map((c) => [c.index, c.multiplicity]),
  ).toEqual(
    [
      [0n, 1n],
      [small, 1n],
    ].sort(([a], [b]) => (a < b ? -1 : Number(a > b))),
  );
}, 20000);

it('merges both split D4 classes under the explicitly based standard B4/D4 embedding', async () => {
  const G = await weylCharacterTable(new Coxeter('B', 4)),
    H = await weylCharacterTable(new Coxeter('D', 4));
  const frame = G.group.cartantype[0][1],
    roots = [G.group.permgens[frame[0]][frame[1]], ...frame.slice(1)];
  const F = await weylClassFusion(H, G, roots),
    classes = rootConjugacyClasses(G.group, G.columns());
  const a = H.classIndex({ family: 'D', bipartition: [[4], []], degeneracy: 0 }),
    b = H.classIndex({ family: 'D', bipartition: [[4], []], degeneracy: 1 });
  expect(F.image(a)).toBe(G.classIndex({ family: 'B', bipartition: [[4], []] }));
  expect(F.image(b)).toBe(F.image(a));
  for (const c of H.columns()) {
    expect(classes.get(permutationKey(G.group.wordtoperm(F.imageWord(c.word))))).toBe(
      F.image(c.index),
    );
  }
});
