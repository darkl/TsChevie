import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import * as api from '../src/hecke/weyl/index.js';

it('certifies a nonreflection C2 embedding in S4 with ordered branching', async () => {
  const H = await api.weylCharacterTable(new Coxeter('A', 1)),
    G = await api.weylCharacterTable(new Coxeter('A', 3)),
    F = await api.weylWordFusion(H, G, [[0, 2]]);
  expect(F.imageOrder).toBe(2n);
  expect(F.kernelOrder).toBe(1n);
  expect(F.imageIndex).toBe(12n);
  expect(F.isInjective).toBe(true);
  expect(F.images).toEqual([0n, 2n]);
  expect(F.induce(H.constant(1)).values.map(String)).toEqual(['12', '0', '4', '0', '0']);
  expect(
    [...G.rows()].map((r) => [
      F.inductionCoefficient(0, r.index),
      F.inductionCoefficient(1, r.index),
    ]),
  ).toEqual([
    [0n, 1n],
    [2n, 1n],
    [0n, 2n],
    [2n, 1n],
    [0n, 1n],
  ]);
});
it('handles the normal Klein four subgroup without any root-reflection certificate', async () => {
  const H = await api.weylCharacterTable(new Coxeter(blockDiagonal([[2]], [[2]]))),
    G = await api.weylCharacterTable(new Coxeter('A', 3)),
    F = await api.weylWordFusion(H, G, [
      [0, 2],
      [1, 0, 2, 1],
    ]);
  expect(F.imageOrder).toBe(4n);
  expect(F.imageIndex).toBe(6n);
  expect(F.images).toEqual([0n, 2n, 2n, 2n]);
  expect(F.induce(H.constant(1)).values.map(String)).toEqual(['6', '0', '6', '0', '0']);
  expect(
    [...G.rows()].map((r) => [...H.rows()].map((h) => F.inductionCoefficient(h.index, r.index))),
  ).toEqual([
    [0n, 0n, 0n, 1n],
    [1n, 1n, 1n, 0n],
    [0n, 0n, 0n, 2n],
    [1n, 1n, 1n, 0n],
    [0n, 0n, 0n, 1n],
  ]);
});
it('requires explicit kernel permission and computes the adjoint via deflation', async () => {
  const H = await api.weylCharacterTable(new Coxeter('A', 2)),
    G = await api.weylCharacterTable(new Coxeter('A', 1)),
    images = [[0], [0]];
  await expect(api.weylWordFusion(H, G, images)).rejects.toThrow(/injective|kernel/);
  const F = await api.weylWordFusion(H, G, images, { requireInjective: false });
  expect(F.kernelOrder).toBe(3n);
  expect(F.imageOrder).toBe(2n);
  expect(F.imageIndex).toBe(1n);
  expect(F.images).toEqual([0n, 1n, 0n]);
  expect(F.induce(H.character(1)).values.map(String)).toEqual(['0', '0']);
  expect(F.induce(H.character(0)).values.map(String)).toEqual(['1', '-1']);
  expect([...F.restrict(G.character(0)).decompose()].map((c) => [c.index, c.multiplicity])).toEqual(
    [[0n, 1n]],
  );
});
it('rejects incorrect relations independently of element orders', async () => {
  const H = await api.weylCharacterTable(new Coxeter('A', 2)),
    G = await api.weylCharacterTable(new Coxeter('A', 3));
  await expect(api.weylWordFusion(H, G, [[0], [2]])).rejects.toThrow(/Coxeter|relation/);
  const A = await api.weylCharacterTable(new Coxeter('A', 1));
  await expect(api.weylWordFusion(A, G, [[0, 1]])).rejects.toThrow(/involution|relation/);
});

it('certifies a large diagonal symmetric embedding without enumerating either group', async () => {
  const H = await api.weylCharacterTable(new Coxeter('A', 9)),
    G = await api.weylCharacterTable(new Coxeter('A', 19)),
    F = await api.weylWordFusion(
      H,
      G,
      Array.from({ length: 9 }, (_, s) => [s, s + 10]),
    );
  expect(F.imageOrder).toBe(3628800n);
  expect(F.imageIndex).toBe(G.order / H.order);
  const standard = G.rowIndex({ family: 'A', partition: [19, 1] }),
    restricted = F.restrict(G.character(standard));
  for (const c of H.columns()) {
    if (c.parameter.family !== 'A') {
      throw new Error('Missing type-A class partition');
    }
    const target = G.column(F.image(c.index));
    expect(target.parameter).toEqual({
      family: 'A',
      partition: [...c.parameter.partition, ...c.parameter.partition].sort((a, b) => b - a),
    });
    expect(
      restricted.value(c.index).equals(2 * c.parameter.partition.filter((p) => p === 1).length - 1),
    ).toBe(true);
  }
  expect([...restricted.decompose()].map((c) => [c.index, c.multiplicity])).toEqual([
    [H.rowIndex({ family: 'A', partition: [9, 1] }), 2n],
    [H.rowIndex({ family: 'A', partition: [10] }), 1n],
  ]);
}, 30000);
it('verifies inverse words and avoids huge isomorphism class-fiber scans', async () => {
  const rank = 32,
    W = new Coxeter(
      Array.from({ length: rank }, (_, s) =>
        Array.from({ length: rank }, (_, t) => 2 * Number(s === t)),
      ),
    ),
    H = await api.weylCharacterTable(W),
    images = Array.from({ length: rank }, (_, s) => {
      if (s === rank - 1) {
        return [s];
      }
      return [s, s + 1];
    }),
    inverse = Array.from({ length: rank }, (_, s) =>
      Array.from({ length: rank - s }, (_, i) => i + s),
    ),
    F = await api.weylWordFusion(H, H, images, {
      inverseGeneratorImages: inverse,
      maximumObjects: 0,
    });
  expect(F.certificate.method).toBe('inverse-words');
  expect(F.certificate.pointObjects).toBe(0);
  expect(F.imageOrder).toBe(2n ** 32n);
  const position = 2n ** 31n + 15n,
    target = F.image(position);
  expect(F.preimages(target, { maxSourceClasses: 0 })).toEqual([position]);
  expect(() => F.images).toThrow(/array/);
  expect(F.induce(H.constant(1), { maxSourceClasses: 0 }).value(target).equals(1)).toBe(true);
}, 30000);
it('retains ordered D fork labels and validates an inverse rather than trusting it', async () => {
  const H = await api.weylCharacterTable(new Coxeter('D', 4)),
    words = [[1], [0], [2], [3]],
    F = await api.weylWordFusion(H, H, words, { inverseGeneratorImages: words });
  for (const degeneracy of [0, 1] as const) {
    const i = H.classIndex({ family: 'D', bipartition: [[4], []], degeneracy }),
      image = F.image(i);
    expect(H.column(image).parameter).toEqual({
      family: 'D',
      bipartition: [[4], []],
      degeneracy: 1 - degeneracy,
    });
    expect(F.preimages(image, { maxSourceClasses: 0 })).toEqual([i]);
  }
  await expect(
    api.weylWordFusion(H, H, words, { inverseGeneratorImages: [[0], [1], [2], [3]] }),
  ).rejects.toThrow(/composite/);
});
it('preserves powers, Frobenius reciprocity and transported source/target frames', async () => {
  const H = await api.weylCharacterTable(new Coxeter(blockDiagonal([[2]], [[2]]))),
    base = new Coxeter('A', 3),
    frame = [2, 0, 1],
    G = await api.weylCharacterTable(
      new Coxeter(frame.map((s) => frame.map((t) => base.cartan[s][t]))),
    ),
    inverse = [1, 2, 0],
    words = [
      [0, 2],
      [1, 0, 2, 1],
    ]
      .reverse()
      .map((word) => word.map((s) => inverse[s])),
    F = await api.weylWordFusion(H, G, words);
  for (const c of H.columns()) {
    for (const k of [-3, 0, 2, 5]) {
      expect(F.image(H.power(c.index, k))).toBe(G.power(F.image(c.index), k));
    }
  }
  for (const h of H.rows()) {
    const induced = F.induce(H.character(h.index));
    expect(induced.degree.equals(F.imageIndex)).toBe(true);
    for (const g of G.rows()) {
      expect(
        induced
          .scalarProduct(G.character(g.index))
          .equals(H.character(h.index).scalarProduct(F.restrict(G.character(g.index)))),
      ).toBe(true);
    }
  }
});
it('handles unit maps and explicitly permitted trivial homomorphisms', async () => {
  const U = await api.weylCharacterTable(new Coxeter('A', 0)),
    G = await api.weylCharacterTable(new Coxeter('A', 2)),
    unit = await api.weylWordFusion(U, G, []);
  expect(unit.imageOrder).toBe(1n);
  expect(unit.imageIndex).toBe(6n);
  expect(unit.induce(U.constant(1)).values.map(String)).toEqual(['6', '0', '0']);
  const trivial = await api.weylWordFusion(G, U, [[], []], { requireInjective: false });
  expect(trivial.kernelOrder).toBe(6n);
  expect(trivial.induce(G.character(0)).value(0).equals(0)).toBe(true);
  expect(trivial.induce(G.constant(1)).value(0).equals(1)).toBe(true);
});
it('snapshots words and rejects malformed inputs and exhausted certification bounds', async () => {
  const H = await api.weylCharacterTable(new Coxeter(blockDiagonal([[2]], [[2]]))),
    words = [[1], [0]],
    inverse = [[1], [0]],
    pending = api.weylWordFusion(H, H, words, { inverseGeneratorImages: inverse });
  words[0][0] = 0;
  inverse[0][0] = 0;
  const F = await pending;
  expect(F.images).toEqual([0n, 2n, 1n, 3n]);
  expect(Object.isFrozen(F)).toBe(true);
  expect(F.generatorImages.every(Object.isFrozen)).toBe(true);
  expect(Object.isFrozen(F.certificate)).toBe(true);
  await expect(api.weylWordFusion(H, H, [[0], [1]], { maximumObjects: 0 })).rejects.toThrow(
    /maximumObjects/,
  );
  await expect(api.weylWordFusion(H, H, [[0], [1]], { maximumOperations: 0 })).rejects.toThrow(
    /maximumOperations/,
  );
  await expect(api.weylWordFusion(H, H, [[0], [1]], { maximumOperations: -1 })).rejects.toThrow(
    /nonnegative/,
  );
  await expect(api.weylWordFusion(H, H, [[0], [1]], { maximumObjects: 1.5 })).rejects.toThrow(
    /safe integer/,
  );
  await expect(api.weylWordFusion(H, H, Array<readonly number[]>(2))).rejects.toThrow(/word/);
  await expect(api.weylWordFusion(H, H, [[0], Array<number>(1)])).rejects.toThrow(/indices/);
  await expect(api.weylWordFusion(H, H, [[0]])).rejects.toThrow(/per original/);
  await expect(
    api.weylWordFusion(H, H, [[0], [1]], null as unknown as api.WeylWordFusionOptions),
  ).rejects.toThrow(/option record/);
});

it('checks the dihedral Coxeter exponents rather than only generator involutions', async () => {
  const B = await api.weylCharacterTable(new Coxeter('B', 2)),
    G = await api.weylCharacterTable(new Coxeter('A', 3)),
    words = [[0], [1, 0, 2, 1]],
    F = await api.weylWordFusion(B, G, words);
  expect(F.imageOrder).toBe(8n);
  expect([...F.induce(B.constant(1)).decompose()].map((c) => [c.index, c.multiplicity])).toEqual([
    [2n, 1n],
    [4n, 1n],
  ]);
  const D = await api.weylCharacterTable(new Coxeter('G', 2));
  await expect(api.weylWordFusion(D, G, words, { requireInjective: false })).rejects.toThrow(
    /Coxeter relation/,
  );
  const A = await api.weylCharacterTable(new Coxeter('A', 2)),
    quotient = await api.weylWordFusion(D, A, [[0], [1]], { requireInjective: false });
  expect(quotient.imageOrder).toBe(6n);
  expect(quotient.kernelOrder).toBe(2n);
  expect(quotient.induce(D.constant(1)).values.map(String)).toEqual(['1', '1', '1']);
});
