import { rationalMultiply, blockDiagonal } from '../src/algebra/Matrix.js';
import { asymptoticReference } from './fixtures/AsymptoticReference.ts';
import { dihedralCharactersReference } from './fixtures/DihedralCharactersReference.ts';
import { expect, it } from 'vitest';
import { Coxeter, type Word } from '../src/coxeter/Coxeter.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import * as api from '../src/hecke/index.js';

function algebra(
  family: 'A' | 'B' | 'G' | 'F',
  rank: number,
  weights: readonly number[],
  normalized: boolean = false,
): api.AsymptoticHeckeAlgebra {
  const v = P.variable('v');
  const H = new api.HeckeAlgebra(
    new Coxeter(family, rank),
    weights.map((d) =>
      normalized ? ([v.pow(d), v.pow(-d).neg()] as const) : ([v.pow(2 * d), -1] as const),
    ),
  );
  return new api.AsymptoticHeckeAlgebra(
    new api.KazhdanLusztigCells(
      new api.KazhdanLusztigBasis(H, weights, {
        normalization: normalized ? 'normalized' : 'standard',
      }),
    ),
  );
}
it('anchors ordered rank-one J characters and sparse actions through the Lusztig map', async () => {
  const J = algebra('A', 1, [2]);
  const table = await api.asymptoticCharacterTable(J);
  const trivial = await table.representation(1);
  const sign = await table.representation(0);
  expect(table.row(0).specialization.index).toBe(0n);
  expect(table.ordinary.value(0, table.ordinary.classOf([0]))).toBe(-1n);
  expect(table.ordinary.value(1, table.ordinary.classOf([0]))).toBe(1n);
  expect(table.value(1, [0, 0])).toBe(1n);
  expect(trivial.trace([0]).isZero).toBe(true);
  expect(table.value(1, [])).toBe(1n);
  expect(table.value(1, [0])).toBe(0n);
  expect(table.value(0, [])).toBe(0n);
  expect(table.value(0, [0])).toBe(1n);
  expect(trivial.column(J.one, 0).map((t) => [t.row, t.coefficient.toString()])).toEqual([
    [0, '1'],
  ]);
  expect(sign.trace(J.basis([0])).equals(1)).toBe(true);
  expect(sign.trace(J.basis([])).isZero).toBe(true);
});
it('matches the native pinned G2 J table and the transpose of Lusztigaw', async () => {
  // Chevie.jl KL.jl:1150-1173, complete ten-word nontrivial block.
  const J = algebra('G', 2, [1, 1]);
  const table = await api.asymptoticCharacterTable(J);
  const words = ['2', '12', '212', '1212', '21212', '1', '21', '121', '2121', '12121'].map((w) =>
    [...w].map((s) => Number(s) - 1),
  );
  const rows = [
    [2, [0, 0, 0, 0, 0, 1, 0, -1, 0, 1]],
    [4, [1, 0, 2, 0, 1, 1, 0, 2, 0, 1]],
    [5, [1, 0, 0, 0, -1, 1, 0, 0, 0, -1]],
    [3, [1, 0, -1, 0, 1, 0, 0, 0, 0, 0]],
  ] as const;
  for (const [row, values] of rows) {
    const model = await table.representation(row);
    for (let j = 0; j < words.length; j++) {
      expect(table.value(row, words[j])).toBe(BigInt(values[j]));
      expect(model.trace(words[j]).equals(values[j])).toBe(true);
    }
  }
  const X = await api.heckeCharacterAsymptotics(J.cells.basis);
  expect((await X.lusztigaw([1, 0, 1])).coefficient(4)).toBe(2n);
  expect(table.value(4, [1, 0, 1])).toBe(2n);
});
it('retains the unequal negative distinguished unit rather than renaming its constituent', async () => {
  const J = algebra('B', 2, [2, 1]);
  const table = await api.asymptoticCharacterTable(J);
  expect(J.one.coefficient([0, 1, 0])).toBe(-1n);
  const values = [...table.rows()].map((r) => table.value(r.index, [0, 1, 0]));
  expect(values).toContain(-1n);
  for (const row of table.rows()) {
    const model = await table.representation(row.index);
    expect(model.trace(J.one).equals(row.degree)).toBe(true);
    expect(model.trace([0, 1, 0]).equals(values[Number(row.index)])).toBe(true);
    expect(model.character.table).toBe(table);
  }
});

function multiply(
  left: api.HeckeRepresentationMatrix,
  right: api.HeckeRepresentationMatrix,
): string[][] {
  return rationalMultiply(
    left.map((r) => r.map((p) => p.evaluate({}))),
    right.map((r) => r.map((p) => p.evaluate({}))),
  ).map((r) => r.map((p) => p.toString()));
}
function coordinates(matrix: api.HeckeRepresentationMatrix): string[][] {
  return matrix.map((r) => r.map((p) => p.toString()));
}
it.each([
  ['B2', 'two-one', [2, 1], false],
  ['G2', 'one-two', [1, 2], false],
  ['G2', 'one-three', [1, 3], false],
  ['G2', 'one-two', [1, 2], true],
] as const)(
  'certifies every %s %s weights=%j normalized=%s character and matrix product independently',
  async (name, chamber, weights, normalized) => {
    const ref = asymptoticReference(name, chamber),
      family = name === 'B2' ? 'B' : 'G',
      J = algebra(family, 2, weights, normalized),
      table = await api.asymptoticCharacterTable(J),
      independent = dihedralCharactersReference(family, weights, ref.words, normalized),
      v = P.variable('v');
    for (const row of table.rows()) {
      const r = Number(row.index),
        model = await table.representation(r),
        matrices = ref.words.map((w) => model.matrix(w));
      expect(model).toBe(await table.representation(r));
      expect(model.dimension).toBe(independent.rows[r].dimension);
      expect(model.trace(J.one).equals(model.dimension)).toBe(true);
      expect(coordinates(model.matrix(J.one))).toEqual(
        Array.from({ length: model.dimension }, (_, i) =>
          Array.from({ length: model.dimension }, (_, j) => String(Number(i === j))),
        ),
      );
      for (let x = 0; x < ref.words.length; x++) {
        const expected = ref.jCharacter(x, independent.rows[r].a, (w) =>
          independent.trace(r, w).mul(v.pow(w.reduce((n, s) => n + weights[s], 0))),
        );
        expect(table.value(r, ref.words[x])).toBe(expected);
        expect(model.trace(ref.words[x]).equals(expected)).toBe(true);
        expect(
          model
            .trace(table.homomorphism.basisImage(ref.words[x]))
            .equals(model.hecke.trace(model.hecke.algebra.basis(ref.words[x]))),
        ).toBe(true);
        for (let y = 0; y < ref.words.length; y++) {
          const result = J.element(
            ref.leading(x, y).map(([z, coefficient]) => ({ word: ref.words[z], coefficient })),
          );
          expect(multiply(matrices[x], matrices[y])).toEqual(coordinates(model.matrix(result)));
        }
      }
      for (const other of table.rows()) {
        const inner = ref.words.reduce(
          (sum, w) => sum + table.value(r, w) * table.value(other.index, [...w].reverse()),
          0n,
        );
        const expected =
          r === Number(other.index)
            ? independent.rows[r].initial.mul(model.dimension).toBigInt()
            : 0n;
        expect(inner).toBe(expected);
      }
    }
  },
  30000,
);
it('records actual G2 ordinary specializations before the native root preference is lost', async () => {
  for (const [weights, normalized, swap] of [
    [[1, 2], false, true],
    [[1, 2], true, false],
    [[1, 3], false, false],
    [[3, 1], false, false],
  ] as const) {
    const table = await api.asymptoticCharacterTable(algebra('G', 2, weights, normalized));
    const expected = swap ? [0n, 1n, 2n, 3n, 5n, 4n] : [0n, 1n, 2n, 3n, 4n, 5n];
    expect([...table.rows()].map((r) => r.specialization.index)).toEqual(expected);
    for (const r of [4, 5]) {
      const model = await table.representation(r);
      for (const word of table.algebra.words) {
        const image = new api.AsymptoticLaurentElement(
          table.algebra,
          table.homomorphism
            .basisImage(word)
            .terms.map((t) => ({ word: t.word, coefficient: t.coefficient.evaluate({ v: 1 }) })),
        );
        const c = table.ordinary.classOf(word);
        expect(model.trace(image).equals(table.ordinary.value(expected[r], c))).toBe(true);
      }
    }
  }
});
it('checks rank-three actual actions against independent leading products and all ordinary values', async () => {
  const ref = asymptoticReference('A3'),
    J = algebra('A', 3, [1, 1, 1]),
    table = await api.asymptoticCharacterTable(J);
  const selected = [...table.rows()].filter(
    (r) => r.parameter.family === 'A' && ['3,1', '2,1,1'].includes(r.parameter.partition.join(',')),
  );
  expect(selected.length).toBe(2);
  for (const row of selected) {
    const model = await table.representation(row.index);
    expect(model.dimension).toBe(3);
    for (const w of ref.words) {
      expect(model.trace(w).equals(table.value(row.index, w))).toBe(true);
      const image = new api.AsymptoticLaurentElement(
        J,
        table.homomorphism
          .basisImage(w)
          .terms.map((t) => ({ word: t.word, coefficient: t.coefficient.evaluate({ v: 1 }) })),
      );
      expect(
        model
          .trace(image)
          .equals(table.ordinary.value(row.specialization.index, table.ordinary.classOf(w))),
      ).toBe(true);
    }
    for (const [x, y] of [
      [4, 11],
      [17, 9],
      [21, 14],
      [23, 15],
    ] as const) {
      const expected = J.element(
        ref.leading(x, y).map(([z, coefficient]) => ({ word: ref.words[z], coefficient })),
      );
      expect(multiply(model.matrix(ref.words[x]), model.matrix(ref.words[y]))).toEqual(
        coordinates(model.matrix(expected)),
      );
    }
  }
}, 30000);
it('supports a nontrivial B3 indexed row without scanning J products', async () => {
  const original = algebra('B', 3, [2, 2, 2]);
  const J = new api.AsymptoticHeckeAlgebra(original.cells, { maximumProducts: 0 });
  const table = await api.asymptoticCharacterTable(J);
  const row = [...table.rows()].find(
    (r) =>
      r.parameter.family === 'B' &&
      r.parameter.bipartition[0].join(',') === '2' &&
      r.parameter.bipartition[1].join(',') === '1',
  );
  expect(row).toBeDefined();
  if (row === undefined) {
    throw new Error('Missing native B3 row');
  }
  const model = await table.representation(row.index);
  expect(model.dimension).toBe(3);
  expect(model.trace(J.one).equals(3)).toBe(true);
  for (const w of J.words) {
    expect(model.trace(w).equals(table.value(row.index, w))).toBe(true);
    const image = new api.AsymptoticLaurentElement(
      J,
      table.homomorphism
        .basisImage(w)
        .terms.map((t) => ({ word: t.word, coefficient: t.coefficient.evaluate({ v: 1 }) })),
    );
    expect(
      model
        .trace(image)
        .equals(table.ordinary.value(row.specialization.index, table.ordinary.classOf(w))),
    ).toBe(true);
  }
  expect(() => J.structureConstants([0], [0])).toThrow(/maximumProducts/);
}, 30000);
it('preserves rank zero, independent tensor weights and interleaved generator frames', async () => {
  const unit = await api.asymptoticCharacterTable(algebra('A', 0, []));
  expect(unit.value(0, [])).toBe(1n);
  expect((await unit.representation(0)).trace(unit.algebra.one).equals(1)).toBe(true);
  const L = algebra('A', 1, [3]),
    R = algebra('B', 2, [2, 1]);
  const [left, right] = await Promise.all([
    api.asymptoticCharacterTable(L),
    api.asymptoticCharacterTable(R),
  ]);
  const original = blockDiagonal(
      L.cells.basis.algebra.group.cartan,
      R.cells.basis.algebra.group.cartan,
    ),
    order = [1, 0, 2],
    weights = [2, 3, 1],
    W = new Coxeter(order.map((i) => order.map((j) => original[i][j]))),
    v = P.variable('u');
  const H = new api.HeckeAlgebra(
    W,
    weights.map((d) => [v.pow(2 * d), -1] as const),
  );
  const J = new api.AsymptoticHeckeAlgebra(
    new api.KazhdanLusztigCells(new api.KazhdanLusztigBasis(H, weights, { variable: 'u' })),
  );
  const table = await api.asymptoticCharacterTable(J),
    indices = W.cartantype.map(([family]) => (family === 'A' ? 0 : 1)),
    model = await table.representation(indices),
    b = W.cartantype.find(([family]) => family === 'B')?.[1],
    a = W.cartantype.find(([family]) => family === 'A')?.[1];
  if (a === undefined || b === undefined) {
    throw new Error('Missing product frames');
  }
  for (const w of J.words) {
    const aw = w.filter((s) => a.includes(s)).map((s) => a.indexOf(s)),
      bw = w.filter((s) => b.includes(s)).map((s) => b.indexOf(s)),
      expected = left.value(0, aw) * right.value(1, bw);
    expect(table.value(indices, w)).toBe(expected);
    expect(model.trace(w).equals(expected)).toBe(true);
  }
  const scalar = v.pow(-2).add(v.pow(3)).mul(P.of(2).pow(-1));
  const input = new api.AsymptoticLaurentElement(
    J,
    J.one.terms.map((t) => ({ word: t.word, coefficient: scalar.mul(t.coefficient) })),
  );
  expect(model.trace(input).equals(scalar.mul(model.dimension))).toBe(true);
  expect(model.character.trace(input).equals(model.trace(input))).toBe(true);
});
it('bounds the linear solve separately, keeps character access sparse and rejects ambiguous parents', async () => {
  const J = algebra('A', 2, [1, 1]),
    table = await api.asymptoticCharacterTable(J, { maximumLinearEntries: 3 });
  expect(table.value(1, [0])).toBe(1n);
  expect(() => table.representation(1)).toThrow(/maximumLinearEntries/);
  // Both the cyclic cell and the native basis require just a 2-by-2 solve.
  const ready = await api.asymptoticCharacterTable(J, { maximumLinearEntries: 4 }),
    model = await ready.representation(1),
    foreign = algebra('A', 2, [1, 1]);
  expect(() => model.column([], model.dimension)).toThrow(/Source/);
  expect(() => model.column([], 0.5)).toThrow(/Source/);
  expect(() => model.trace(foreign.zero)).toThrow(/same parent/);
  expect(() => model.character.trace(foreign.zero)).toThrow(/same parent/);
  expect(() => ready.value(1, [2])).toThrow();
  await expect(api.asymptoticCharacterTable(algebra('F', 4, [1, 1, 2, 2]))).rejects.toThrow(
    /maximumElements/,
  );
  await expect(api.asymptoticCharacterTable(J, { maximumLinearEntries: -1 })).rejects.toThrow();
});

it('bounds a cyclic cell separately from the degree and needs no generic trace reductions', async () => {
  const J = algebra('G', 2, [1, 1]);
  const small = await api.asymptoticCharacterTable(J, { maximumLinearEntries: 24 });
  // The degree-two row occurs in five-dimensional left cells.
  await expect(async () => small.representation(4)).rejects.toThrow(/maximumLinearEntries/);
  const table = await api.asymptoticCharacterTable(J, {
    maximumLinearEntries: 25,
    maxTraceStates: 0,
  });
  const model = await table.representation(4);
  expect(model.trace([1, 0, 1]).equals(2)).toBe(true);
  expect(() => table.value(4, [1, 0, 1])).toThrow(/maxTraceStates/);
});
