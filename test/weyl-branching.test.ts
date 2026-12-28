import { expect, it, vi } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { rootdatum } from '../src/rootdata/RootDatumConstructors.js';
import { subspets } from '../src/rootdata/RootDatumSubcoset.js';
import {
  weylCharacterTable,
  weylClassFusion,
  weylSubgroupFusion,
} from '../src/hecke/weyl/index.js';

it('matches the native induction table printed in pinned Chevie.jl Chars.jl:1830-1842', async () => {
  const G = await weylCharacterTable(new Coxeter('A', 3)),
    F = await weylSubgroupFusion(G, [0, 2]);
  const expected = [
    [1, 0, 0, 0],
    [1, 1, 1, 0],
    [1, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0, 0, 1],
  ];
  for (const g of G.rows()) {
    const restricted = F.restrict(G.character(g.index));
    for (const h of F.source.rows()) {
      const induced = F.induce(F.source.character(h.index));
      const coefficient = expected[Number(g.index)][Number(h.index)];
      expect(restricted.multiplicity(h.index).equals(coefficient)).toBe(true);
      expect(F.inductionCoefficient(h.index, g.index)).toBe(BigInt(coefficient));
      expect(induced.multiplicity(g.index).equals(coefficient)).toBe(true);
      expect(induced.scalarProduct(G.character(g.index))).toEqual(
        F.source.character(h.index).scalarProduct(restricted),
      );
      expect(induced.degree.equals(F.subgroupIndex * h.degree)).toBe(true);
    }
  }
});

it('retains ordered D split values in the two fork permutation characters', async () => {
  const G = await weylCharacterTable(new Coxeter('D', 4));
  const P = await weylSubgroupFusion(G, [0, 2, 3]),
    M = await weylSubgroupFusion(G, [1, 2, 3]);
  const plus = G.classIndex({ family: 'D', bipartition: [[4], []], degeneracy: 0 });
  const minus = G.classIndex({ family: 'D', bipartition: [[4], []], degeneracy: 1 });
  const p = P.induce(P.source.constant(1)),
    m = M.induce(M.source.constant(1));
  expect(p.degree.equals(8)).toBe(true);
  expect(p.value(plus).equals(2)).toBe(true);
  expect(p.value(minus).equals(0)).toBe(true);
  expect(m.value(plus).equals(0)).toBe(true);
  expect(m.value(minus).equals(2)).toBe(true);
  const decomp = [...p.decompose()];
  expect(decomp.reduce((n, c) => n + c.multiplicity * c.degree, 0n)).toBe(8n);
});

it('evaluates only the requested induction fiber and enforces enumeration bounds', async () => {
  const G = await weylCharacterTable(new Coxeter('A', 3)),
    F = await weylSubgroupFusion(G, [0, 2]);
  const compute = vi.fn(() => 7),
    h = F.source.classFunction(compute),
    g = F.induce(h);
  expect(compute).not.toHaveBeenCalled();
  const four = G.classIndex({ family: 'A', partition: [4] });
  expect(g.value(four).equals(0)).toBe(true);
  expect(compute).not.toHaveBeenCalled();
  expect(g.degree.equals(42)).toBe(true);
  expect(compute).toHaveBeenCalledTimes(1);
  const fresh = await weylSubgroupFusion(G, [0, 2]);
  const limited = fresh.induce(fresh.source.constant(1), { maxSourceClasses: 0 });
  expect(() => limited.degree).toThrow(/maxSourceClasses/);
  expect(() => F.restrict(F.source.character(0))).toThrow(/target table/);
  expect(() => F.induce(G.character(0))).toThrow(/source table/);
});

it('uses inverse root transport on enormous isomorphism class axes', async () => {
  const cartan = Array.from({ length: 40 }, () => new Coxeter('A', 1).cartan).reduce(
    (a, b) => blockDiagonal(a, b),
    [] as number[][],
  );
  const G = await weylCharacterTable(new Coxeter(cartan));
  const roots = [...G.group.rank].reverse(),
    F = await weylClassFusion(G, G, roots);
  const input = 2n ** 39n + 7n,
    image = F.image(input);
  expect(F.preimages(image, { maxSourceClasses: 0 })).toEqual([input]);
  expect(() => F.images).toThrow(/array/);
  const value = F.induce(
    G.classFunction((i) => i + 1n),
    { maxSourceClasses: 0 },
  );
  expect(value.value(image).equals(input + 1n)).toBe(true);
});

it('reuses existing embedded root-data subcosets, retaining the based parent check', async () => {
  const G = await weylCharacterTable(new Coxeter('A', 3)),
    R = rootdatum('gl', 4);
  const F = await weylSubgroupFusion(G, subspets(R, [0, 2]));
  expect(F.images).toEqual([0n, 1n, 1n, 2n]);
  const wrong = await weylCharacterTable(new Coxeter('B', 3));
  await expect(weylSubgroupFusion(wrong, subspets(R, [0, 2]))).rejects.toThrow(/parent/);
});
