import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import * as hecke from '../src/hecke/index.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';

const P = api.MultivariateLaurentPolynomial;
const x = P.variable('x'),
  y = P.variable('y');

/** Form a Cartan direct sum and optionally interleave the ambient generators. */
function group(factors: readonly api.Coxeter[], order?: readonly number[]): api.Coxeter {
  const cartan = factors.reduce((c, w) => blockDiagonal(c, w.cartan), [] as number[][]);
  if (order === undefined) {
    return new api.Coxeter(cartan);
  }
  return new api.Coxeter(order.map((i) => order.map((j) => cartan[i][j])));
}

it('uses the ordered A1 times A1 table for D2 with independent quadratic roots', () => {
  const a = P.variable('a'),
    b = P.variable('b'),
    c = P.variable('c'),
    d = P.variable('d');
  const H = new api.HeckeAlgebra(new api.Coxeter('D', 2), [
    [a, b],
    [c, d],
  ]);
  const table = hecke.heckeCharacterTable(H);
  expect(table).toBeInstanceOf(api.HeckeCharacterTable);
  expect(table.algebra).toBe(H);
  expect(table.family).toBe('product');
  expect(table.factorSizes).toEqual([2, 2]);
  expect(table.size).toBe(4n);
  expect(table.rowLabels).toEqual(['11,11', '11,2', '2,11', '2,2']);
  expect(table.columnLabels).toEqual(table.rowLabels);
  expect(table.classWords).toEqual([[], [1], [0], [0, 1]]);
  expect(table.classSizes).toEqual([1n, 1n, 1n, 1n]);
  expect(table.centralizers).toEqual([4n, 4n, 4n, 4n]);
  expect(table.rowParameters[1]).toEqual({
    family: 'product',
    kind: 'character',
    indices: [0, 1],
    factors: [
      { family: 'A', partition: [1, 1] },
      { family: 'A', partition: [2] },
    ],
  });
  expect(table.columnParameters[1]).toEqual({ ...table.rowParameters[1], kind: 'class' });
  expect(table.row([0, 1])).toEqual({ label: '11,2', parameter: table.rowParameters[1] });
  expect(table.column(2n)).toEqual({
    label: '2,11',
    parameter: table.columnParameters[2],
    word: [0],
    centralizer: 4n,
    classSize: 1n,
  });
  const selected = table.value([1, 0], [1, 1]);
  expect(selected.equals(a.mul(d))).toBe(true);
  expect(selected).toBe(table.value(2, 3n));
  const first = table.schurElement([0, 1]);
  expect(
    first.equals(
      b
        .neg()
        .mul(a.pow(-1))
        .add(1)
        .mul(c.neg().mul(d.pow(-1)).add(1)),
    ),
  ).toBe(true);
  expect(table.values).toEqual(
    [
      [b, d],
      [b, c],
      [a, d],
      [a, c],
    ].map(([s, t]) => [P.of(1), t, s, s.mul(t)]),
  );
  expect(table.values[2][3]).toBe(selected);
  expect(table.schurElements[1]).toBe(first);
  expect(api.schurElements(H)).toEqual(table.schurElements);
  expect(table.rowLabels).toBe(table.rowLabels);
  for (const value of [
    table,
    table.rowParameters,
    table.columnParameters,
    table.rowParameters[1],
    table.classWords,
    table.classWords[3],
    table.values,
    table.values[2],
    table.schurElements,
    table.row(1),
    table.column(2),
    table.factorSizes,
  ]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
  const label = table.rowParameters[1];
  if (label.family !== 'product') {
    throw new Error('Expected product metadata');
  }
  expect(Object.isFrozen(label.factors)).toBe(true);
  expect(Object.isFrozen(label.indices)).toBe(true);
});

it('keeps the established unit and connected labels for zero and one components', () => {
  const empty = new api.Coxeter([]);
  const unit = api.heckeCharacterTable(new api.HeckeAlgebra(empty), { factors: [] });
  expect(unit.family).toBe('A');
  expect(unit.size).toBe(1n);
  expect(unit.factorSizes).toEqual([]);
  expect(unit.row([])).toEqual({ label: '1', parameter: { family: 'A', partition: [1] } });
  expect(unit.column(0n).word).toEqual([]);
  expect(unit.value([], []).equals(1)).toBe(true);
  expect(unit.schurElement([]).equals(1)).toBe(true);
  const W = group([empty, new api.Coxeter('A', 2), empty]);
  const single = api.heckeCharacterTable(new api.HeckeAlgebra(W, x), { factors: [{}] });
  expect(single.family).toBe('A');
  expect(single.factorSizes).toEqual([3]);
  expect(single.value([1], [2])).toBe(single.value(1, 2));
  expect(single.schurElement([0])).toBe(single.schurElement(0n));
  expect(single.column([2]).word).toEqual([0, 1]);
  expect(() => unit.value([0], [])).toThrow(RangeError);
});

it('transports interleaved C2, A2 and A1 factors with unequal parameters in ambient order', () => {
  const W = group(
    [new api.Coxeter('A', 2), new api.Coxeter('A', 1), new api.Coxeter('C', 2)],
    [3, 1, 2, 4, 0],
  );
  expect(W.cartantype).toEqual([
    ['B', [3, 0]],
    ['A', [1, 4]],
    ['A', [2]],
  ]);
  const X = P.variable('X'),
    z = P.variable('z');
  const H = new api.HeckeAlgebra(W, [
    [y, -1],
    [x, -1],
    [z, -1],
    [X, -1],
    [x, -1],
  ]);
  const T = api.heckeCharacterTable(H);
  expect(T.factorSizes).toEqual([5, 3, 2]);
  const B = api.heckeCharacterTable(
    new api.HeckeAlgebra(new api.Coxeter('B', 2), [
      [X, -1],
      [y, -1],
    ]),
  );
  const A = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 2), x));
  const L = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 1), z));
  expect(T.column([1, 2, 1]).word).toEqual([3, 1, 4, 2]);
  for (let i = 0; i < 30; i++) {
    const u = Math.floor(i / 6),
      v = Math.floor(i / 2) % 3,
      w = i % 2;
    const word = [
      ...B.classWords[u].map((s) => [3, 0][s]),
      ...A.classWords[v].map((s) => [1, 4][s]),
      ...L.classWords[w].map(() => 2),
    ];
    expect(T.classWords[i]).toEqual(word);
    expect(W.permtoword(W.wordtoperm(word))).toHaveLength(word.length);
    expect(T.rowLabels[i]).toBe([B.rowLabels[u], A.rowLabels[v], L.rowLabels[w]].join(','));
    expect(
      T.schurElement(i).equals(B.schurElement(u).mul(A.schurElement(v)).mul(L.schurElement(w))),
    ).toBe(true);
    for (let j = 0; j < 30; j++) {
      const expected = B.value(u, Math.floor(j / 6))
        .mul(A.value(v, Math.floor(j / 2) % 3))
        .mul(L.value(w, j % 2));
      expect(T.value(i, j).equals(expected)).toBe(true);
    }
  }
});

it('preserves split D4 signs and reordered generator embeddings next to a G2 component', () => {
  const W = group([new api.Coxeter('D', 4), new api.Coxeter('G', 2)], [3, 5, 0, 2, 4, 1]);
  const T = api.heckeCharacterTable(new api.HeckeAlgebra(W, x));
  const D = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 4), x));
  const frame = W.cartantype[0][1];
  const G = W.cartantype[1][1];
  const plus = D.columnLabels.indexOf('22+'),
    minus = D.columnLabels.indexOf('22-');
  expect(plus).toBeGreaterThanOrEqual(0);
  expect(minus).toBeGreaterThanOrEqual(0);
  for (const k of [plus, minus]) {
    const col = T.column([k, 3]);
    expect(col.word).toEqual([...D.classWords[k].map((s) => frame[s]), ...G]);
    expect(col.label).toBe(D.columnLabels[k] + ',G_2');
    for (const i of [0, 1]) {
      expect(T.value([i, 4], [k, 3]).equals(D.value(i, k).mul(x))).toBe(true);
    }
  }
  expect(T.value([0, 4], [plus, 3]).equals(T.value([0, 4], [minus, 3]))).toBe(false);
});

it('combines F4 long and short reflections with E6 and the E7 central lift', () => {
  const W = group([new api.Coxeter('F', 4), new api.Coxeter('E', 6), new api.Coxeter('E', 7)]);
  const a = P.variable('a'),
    b = P.variable('b'),
    v = P.variable('v');
  const H = new api.HeckeAlgebra(W, [
    [x, -1],
    [x, -1],
    [y, -1],
    [y, -1],
    ...Array.from({ length: 6 }, () => [a, b] as const),
    ...Array.from({ length: 7 }, () => [v.pow(2), -1] as const),
  ]);
  const T = api.heckeCharacterTable(H, { factors: [{}, {}, { rootParameter: v.neg() }] });
  expect(T.factorSizes).toEqual([25, 25, 60]);
  expect(T.column([11, 15, 31]).word).toEqual([0, 4, 16]);
  // There are respectively 12 long, 36 and 63 positive roots.
  expect(T.column([11, 15, 31]).classSize).toBe(12n * 36n * 63n);
  expect(T.column([16, 15, 30]).classSize).toBe(12n * 36n);
  const row = [4, 3, 58];
  expect(T.value(row, 0n).equals(2 * 6 * 512)).toBe(true);
  // The E6 reflection module has eigenvalue multiplicities 5 and 1.
  // On the ordered E7 row the central word acts by the chosen root to power 63.
  const tail = a.mul(5).add(b).mul(v.neg().pow(63)).mul(512);
  expect(T.value(row, [11, 15, 30]).equals(x.mul(2).mul(tail))).toBe(true);
  expect(T.value(row, [16, 15, 30]).equals(y.sub(1).mul(tail))).toBe(true);
});

it('keeps independent E8 choices and root-free entries without materializing a product matrix', () => {
  const E = new api.Coxeter('E', 8);
  const W = group([E, E]);
  const H = new api.HeckeAlgebra(W, x.pow(2));
  const factors = [{ rootParameter: x }, { rootParameter: x.neg() }];
  const T = api.heckeCharacterTable(H, { factors });
  factors[1].rootParameter = x;
  expect(T.size).toBe(12544n);
  expect(T.value([61, 61], [64, 64]).equals(x.pow(18).neg())).toBe(true);
  expect(T.value([61, 61], [64, 64])).toBe(T.value(61 * 112 + 61, 64 * 112 + 64));
  expect(T.row([61, 104]).label).toBe('\\phi_{4096,12},\\phi_{4096,11}');
  expect(T.column([64, 65]).word).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 10]);
  const mixed = api.heckeCharacterTable(
    new api.HeckeAlgebra(
      W,
      W.rank.map((i) => [i < 8 ? x.pow(2) : y, -1] as const),
    ),
    { factors: [{ rootParameter: x.neg() }, {}] },
  );
  expect(mixed.value([61, 67], [64, 65]).equals(x.pow(9).mul(y.mul(7).sub(1)))).toBe(true);
  expect(() => mixed.value([61, 61], [64, 64])).toThrow(/rootParameter/);
  expect(mixed.schurElement([61, 61]).isZero).toBe(false);
});

it(
  'addresses products beyond the safe integer and JavaScript array limits',
  { timeout: 20000 },
  () => {
    const n = 54;
    const W = new api.Coxeter(
      Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 2 : 0))),
    );
    const T = api.heckeCharacterTable(new api.HeckeAlgebra(W, 1));
    const last = 2n ** 54n - 1n;
    expect(T.size).toBe(last + 1n);
    expect(T.order).toBe(T.size);
    expect(T.column(last).word).toEqual(W.rank);
    expect(T.column(last - 1n).classSize).toBe(1n);
    expect(T.row(last).label).toBe(Array<string>(n).fill('2').join(','));
    expect(T.value(last - 1n, last).equals(-1)).toBe(true);
    expect(T.value(last, last).equals(1)).toBe(true);
    expect(T.schurElement(last).equals(T.order)).toBe(true);
    expect(() => T.value(Number(last - 1n), 0)).toThrow(RangeError);
    for (const access of [
      () => T.rowLabels,
      () => T.classWords,
      () => T.values,
      () => T.schurElements,
    ]) {
      expect(access).toThrow(/array|materializ/i);
    }
  },
);

it('validates every component index and the arity of positional options', () => {
  const H = new api.HeckeAlgebra(new api.Coxeter('D', 2));
  const T = api.heckeCharacterTable(H);
  for (const bad of [
    NaN,
    Infinity,
    -1,
    1.5,
    4,
    4n,
    -1n,
    [],
    [1],
    [1, 0, 0],
    [0, 2],
    [1, -1],
    [0.5, 1],
    [0, NaN],
    Array<number>(2),
  ]) {
    expect(() => T.value(bad, 0)).toThrow(RangeError);
    expect(() => T.value(0, bad)).toThrow(RangeError);
    expect(() => T.schurElement(bad)).toThrow(RangeError);
    expect(() => T.row(bad)).toThrow(RangeError);
    expect(() => T.column(bad)).toThrow(RangeError);
  }
  expect(() => api.heckeCharacterTable(H, { factors: [{}] })).toThrow(/factor/i);
  expect(() => api.heckeCharacterTable(H, { factors: [{}, {}, {}] })).toThrow(/factor/i);
  expect(() => api.heckeCharacterTable(H, { factors: Array<api.HeckeFactorOptions>(2) })).toThrow(
    /factor/i,
  );
});
