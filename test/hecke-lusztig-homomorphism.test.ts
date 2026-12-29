import { expect, it, vi } from 'vitest';
import { asymptoticReference } from './fixtures/AsymptoticReference.ts';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import * as api from '../src/hecke/index.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
const v = P.variable('v');
function target(
  family: 'A' | 'B' | 'G' | 'F',
  rank: number,
  weights: readonly number[],
  normalized: boolean = false,
  variable: string = 'v',
): api.AsymptoticHeckeAlgebra {
  const u = P.variable(variable);
  const H = new api.HeckeAlgebra(
    new Coxeter(family, rank),
    weights.map((d) =>
      normalized ? ([u.pow(d), u.pow(-d).neg()] as const) : ([u.pow(2 * d), -1] as const),
    ),
  );
  const B = new api.KazhdanLusztigBasis(H, weights, {
    normalization: normalized ? 'normalized' : 'standard',
    variable,
  });
  return new api.AsymptoticHeckeAlgebra(new api.KazhdanLusztigCells(B));
}
it('uses the revised Lusztig dagger normalization on both exact rank-one root pairs', () => {
  for (const normalized of [false, true]) {
    const J = target('A', 1, [2], normalized),
      phi = api.lusztigHomomorphism(J);
    const image = phi.generatorImage(0);
    expect(image.coefficient([]).equals(v.pow(normalized ? 2 : 4))).toBe(true);
    expect(image.coefficient([0]).equals(normalized ? v.pow(-2).neg() : -1)).toBe(true);
    const c = phi.basisImage([0], 'cprime-dagger');
    expect(c.coefficient([]).isZero).toBe(true);
    expect(c.coefficient([0]).equals(v.pow(2).add(v.pow(-2)))).toBe(true);
    expect(phi.basisImage([0], 'c').equals(c.neg())).toBe(true);
    expect(phi.one.equals(phi.apply(J.cells.basis.algebra.one))).toBe(true);
    expect(phi.apply([0, 0]).equals(image.mul(image))).toBe(true);
    expect(phi.basisImage([0, 0]).equals(phi.one)).toBe(true);
  }
});
it('exposes sparse signed cell columns without materializing generator matrices', () => {
  const J = target('A', 2, [1, 1]),
    C = J.cells;
  const representation = C.leftCellRepresentation([0], 'sign-dual');
  const source = representation.cell.findIndex((w) => w.join(',') === '0');
  expect(representation.column([0], source).length).toBeGreaterThan(0);
  for (const { row, coefficient } of representation.column([0], source)) {
    expect(coefficient.equals(representation.generator(0)[row][source])).toBe(true);
  }
});
it.each([
  ['A2', 'equal', [1, 1]],
  ['B2', 'two-one', [2, 1]],
  ['G2', 'one-two', [1, 2]],
] as const)(
  'projects every %s %s pinned product to the actual source cell',
  (name, chamber, weights) => {
    const ref = asymptoticReference(name, chamber);
    const C = target(name === 'A2' ? 'A' : name === 'B2' ? 'B' : 'G', 2, weights, true).cells;
    for (const [x, w] of ref.words.entries()) {
      for (const [y, u] of ref.words.entries()) {
        const projected = C.leftCellPrimeAction([0, 0, ...w], u);
        const expected = [...ref.fullProduct(x, y)].filter(([z]) => ref.a[z] === ref.a[y]);
        expect(
          projected.map((t) => [ref.position(t.word), t.coefficient.toString()]).sort(),
        ).toEqual(expected.map(([z, c]) => [z, c.toString()]).sort());
        const M = C.leftCellRepresentation(u, 'sign-dual');
        const source = M.cell.findIndex((t) => ref.position(t) === y);
        const dual = C.leftCellPrimeAction(w, u, 'sign-dual');
        expect(dual).toEqual(
          M.column(C.basis.basis(w), source).map((t) => ({
            word: M.cell[t.row],
            coefficient: t.coefficient,
          })),
        );
        expect(Object.isFrozen(projected)).toBe(true);
      }
    }
    expect(() => C.leftCellPrimeAction([2], [])).toThrow(RangeError);
    expect(() => C.leftCellPrimeAction([], [-1])).toThrow(RangeError);
    expect(() => C.leftCellPrimeAction([], [], 'invalid' as 'cprime')).toThrow(RangeError);
  },
);
it('evaluates canonical images and leading products without expanding an ambient C-prime product', () => {
  const J = target('B', 2, [2, 1]);
  const phi = api.lusztigHomomorphism(J);
  const expand = vi.spyOn(api.KazhdanLusztigBasis.prototype, 'basis');
  const convert = vi.spyOn(api.KazhdanLusztigBasis.prototype, 'coordinates');
  try {
    const w = [0, 1, 0];
    expect(phi.basisImage(w, 'cprime-dagger').equals(phi.basisImage(w, 'c').neg())).toBe(true);
    expect(phi.basisImage(w, 'cprime').isZero).toBe(false);
    expect(J.structureConstants([0, 1], [1, 0]).length).toBeGreaterThan(0);
    expect(expand).not.toHaveBeenCalled();
    expect(convert).not.toHaveBeenCalled();
  } finally {
    expand.mockRestore();
    convert.mockRestore();
  }
});
it('retains the unequal negative unit and guards expensive full-parent maps before cell construction', () => {
  const J = target('B', 2, [2, 1]),
    phi = api.lusztigHomomorphism(J);
  expect(phi.one.coefficient([0, 1, 0]).equals(-1)).toBe(true);
  expect(phi.apply([]).equals(phi.one)).toBe(true);
  const F = target('F', 4, [1, 1, 2, 2]);
  expect(() => api.lusztigHomomorphism(F)).toThrow(/maximumElements/);
});

it.each([
  ['A2', 'equal', [1, 1]],
  ['B2', 'one-two', [1, 2]],
  ['B2', 'two-one', [2, 1]],
  ['G2', 'one-two', [1, 2]],
  ['G2', 'one-three', [1, 3]],
] as const)(
  'matches every independent %s %s dagger image and basis product',
  (name, chamber, weights) => {
    const ref = asymptoticReference(name, chamber),
      J = target(name === 'A2' ? 'A' : name === 'B2' ? 'B' : 'G', 2, weights);
    const phi = api.lusztigHomomorphism(J);
    const images = ref.words.map((w) => phi.basisImage(w, 'cprime-dagger'));
    for (let x = 0; x < ref.words.length; x++) {
      const expected = new api.AsymptoticLaurentElement(
        J,
        [...ref.lusztigDagger(x)].map(([z, coefficient]) => ({ word: ref.words[z], coefficient })),
      );
      expect(images[x].equals(expected)).toBe(true);
      expect(phi.one.mul(images[x]).equals(images[x])).toBe(true);
      expect(images[x].mul(phi.one).equals(images[x])).toBe(true);
      for (let y = 0; y < ref.words.length; y++) {
        let product = phi.zero;
        for (const [z, c] of ref.fullProduct(x, y)) {
          product = product.add(images[z].scale(c));
        }
        expect(images[x].mul(images[y]).equals(product)).toBe(true);
      }
    }
  },
  30000,
);
it('checks A3 images from full independent regular products without a second KL computation', () => {
  const ref = asymptoticReference('A3'),
    J = target('A', 3, [1, 1, 1]),
    phi = api.lusztigHomomorphism(J);
  for (let x = 0; x < ref.words.length; x++) {
    const expected = new api.AsymptoticLaurentElement(
      J,
      [...ref.lusztigDagger(x)].map(([z, coefficient]) => ({ word: ref.words[z], coefficient })),
    );
    expect(phi.basisImage(ref.words[x], 'cprime-dagger').equals(expected)).toBe(true);
  }
  for (const [x, y] of [
    [4, 11],
    [17, 9],
    [21, 14],
    [23, 15],
  ] as const) {
    const H = phi.source;
    expect(
      phi
        .apply(H.basis(ref.words[x]).mul(H.basis(ref.words[y])))
        .equals(phi.basisImage(ref.words[x]).mul(phi.basisImage(ref.words[y]))),
    ).toBe(true);
  }
}, 30000);
it('preserves exact scalar extension, all native basis conversions and the bar involution', () => {
  const J = target('B', 2, [1, 2]),
    phi = api.lusztigHomomorphism(J),
    B = J.cells.basis,
    H = phi.source;
  const scalar = v.pow(3).add(v.pow(-2)).mul(P.of(2).pow(-1));
  const h = H.T([0, 1, 0])
    .scale(scalar)
    .add(H.generator(1).scale(v.pow(-4)));
  const image = phi.apply(h);
  expect(image.mul(J.one).equals(image)).toBe(true);
  expect(
    image.equals(
      phi
        .apply(H.T([0, 1, 0]))
        .scale(scalar)
        .add(phi.generatorImage(1).scale(v.pow(-4))),
    ),
  ).toBe(true);
  for (const convention of ['cprime', 'c', 'd', 'dprime'] as const) {
    for (const w of J.words) {
      expect(phi.basisImage(w, convention).equals(phi.apply(B.basis(w, convention)))).toBe(true);
    }
  }
  const reversed = new api.AsymptoticLaurentElement(
    J,
    image.terms.map((t) => ({ word: t.word, coefficient: B.barCoefficient(t.coefficient) })),
  );
  expect(phi.apply(B.bar(h)).equals(reversed)).toBe(true);
  expect(() => phi.apply(H.scalar(P.variable('u')))).toThrow(/coefficients/);
  for (const input of [new Array<number>(1), 0, { length: 0 }] as number[][]) {
    expect(() => phi.apply(input)).toThrow(RangeError);
  }
  expect(() => phi.apply(new api.HeckeAlgebra(H.group, v.pow(2)).one)).toThrow(/same parent/);
  const K = target('B', 2, [1, 2]);
  expect(() => image.add(new api.AsymptoticLaurentElement(K, []))).toThrow(/same parent/);
  expect(
    new api.AsymptoticLaurentElement(J, [
      { word: [0, 0], coefficient: scalar },
      { word: [], coefficient: scalar.neg() },
    ]).isZero,
  ).toBe(true);
});
it('respects normalized weighted parameters and generator-frame transport', () => {
  const ref = asymptoticReference('B2', 'one-two'),
    order = [1, 0];
  const W = new Coxeter(order.map((i) => order.map((j) => ref.W.cartan[i][j]))),
    u = P.variable('u');
  const H = new api.HeckeAlgebra(W, [
    [u.pow(4), -1],
    [u.pow(2), -1],
  ]);
  const B = new api.KazhdanLusztigBasis(H, [2, 1], { variable: 'u' }),
    J = new api.AsymptoticHeckeAlgebra(new api.KazhdanLusztigCells(B));
  const phi = api.lusztigHomomorphism(J);
  for (let x = 0; x < ref.words.length; x++) {
    const expected = new api.AsymptoticLaurentElement(
      J,
      [...ref.lusztigDagger(x)].map(([z, p]) => ({
        word: ref.words[z].map((s) => 1 - s),
        coefficient: new P(
          p.terms.map((t) => ({
            coefficient: t.coefficient,
            powers: t.powers.map(([, e]) => ['u', e] as const),
          })),
        ),
      })),
    );
    expect(
      phi
        .basisImage(
          ref.words[x].map((s) => 1 - s),
          'cprime-dagger',
        )
        .equals(expected),
    ).toBe(true);
  }
  const normalized = target('B', 2, [1, 2], true),
    normal = api.lusztigHomomorphism(normalized),
    standard = api.lusztigHomomorphism(target('B', 2, [1, 2]));
  for (const w of normalized.words) {
    const a = normal.basisImage(w),
      b = standard.basisImage(w, 'normalized');
    expect(a.terms.map((t) => [t.word, t.coefficient.toString()])).toEqual(
      b.terms.map((t) => [t.word, t.coefficient.toString()]),
    );
  }
});
it('has the unit-group map and tensor images with independent component scales', () => {
  const U = api.lusztigHomomorphism(target('A', 0, []));
  expect(U.one.coefficient([]).equals(1)).toBe(true);
  expect(
    U.apply(U.source.scalar(v.pow(-3)))
      .coefficient([])
      .equals(v.pow(-3)),
  ).toBe(true);
  const L = target('A', 1, [3]),
    R = target('B', 2, [2, 1]),
    left = api.lusztigHomomorphism(L),
    right = api.lusztigHomomorphism(R);
  const W = new Coxeter(
    blockDiagonal(L.cells.basis.algebra.group.cartan, R.cells.basis.algebra.group.cartan),
  );
  const H = new api.HeckeAlgebra(
    W,
    [3, 2, 1].map((d) => [v.pow(2 * d), -1] as const),
  );
  const J = new api.AsymptoticHeckeAlgebra(
      new api.KazhdanLusztigCells(new api.KazhdanLusztigBasis(H, [3, 2, 1])),
    ),
    phi = api.lusztigHomomorphism(J);
  const a = left.basisImage([0]),
    b = right.basisImage([0, 1, 0]);
  const expected = new api.AsymptoticLaurentElement(
    J,
    a.terms.flatMap((x) =>
      b.terms.map((y) => ({
        word: [...x.word, ...y.word.map((s) => s + 1)],
        coefficient: x.coefficient.mul(y.coefficient),
      })),
    ),
  );
  expect(phi.basisImage([0, 1, 2, 1]).equals(expected)).toBe(true);
});

it('keeps image construction independent of the leading-product budget and retains global components', () => {
  const original = target('A', 2, [1, 1]);
  const J = new api.AsymptoticHeckeAlgebra(original.cells, { maximumProducts: 0 });
  const phi = api.lusztigHomomorphism(J),
    x = phi.generatorImage(0);
  expect(x.coefficient([0, 1, 0]).equals(-1)).toBe(true);
  expect(phi.one.terms.length).toBe(4);
  expect(() => x.mul(x)).toThrow(/maximumProducts/);
  expect(() => api.lusztigHomomorphism(J, { maximumElements: 5 })).toThrow(/maximumElements/);
});
