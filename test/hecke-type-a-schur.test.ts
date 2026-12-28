import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/hecke/characters/TypeASchurElements.js';

const P = api.MultivariateLaurentPolynomial;
type Polynomial = api.MultivariateLaurentPolynomial;
type Matrix2 = readonly [readonly [Polynomial, Polynomial], readonly [Polynomial, Polynomial]];

function multiply(a: Matrix2, b: Matrix2): Matrix2 {
  return [
    [
      a[0][0].mul(b[0][0]).add(a[0][1].mul(b[1][0])),
      a[0][0].mul(b[0][1]).add(a[0][1].mul(b[1][1])),
    ],
    [
      a[1][0].mul(b[0][0]).add(a[1][1].mul(b[1][0])),
      a[1][0].mul(b[0][1]).add(a[1][1].mul(b[1][1])),
    ],
  ];
}

it('fixes standard-trace A2 Schur elements in the partition character order', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 2)));
  expect(table.rowLabels).toEqual(['111', '21', '3']);
  expect(table.schurElements.map((s) => s.toCanonical(['q']))).toEqual([
    [
      [[-3], '1'],
      [[-2], '2'],
      [[-1], '2'],
      [[0], '1'],
    ],
    [
      [[-1], '1'],
      [[0], '1'],
      [[1], '1'],
    ],
    [
      [[0], '1'],
      [[1], '2'],
      [[2], '2'],
      [[3], '1'],
    ],
  ]);
});

it('checks the exact trace identity on all two-generator words through length six with an independent representation', () => {
  const a = P.variable('a');
  const b = P.variable('b');
  const W = new api.Coxeter('A', 2);
  const H = new api.HeckeAlgebra(W, [
    [a, b],
    [a, b],
  ]);
  const table = api.heckeCharacterTable(H);
  const identity: Matrix2 = [
    [P.of(1), P.of(0)],
    [P.of(0), P.of(1)],
  ];
  // A polynomial two-dimensional Specht representation in the ordered roots.
  const generators: readonly Matrix2[] = [
    [
      [b, P.of(1)],
      [P.of(0), a],
    ],
    [
      [a, P.of(0)],
      [a.mul(b).neg(), b],
    ],
  ];
  const canonical = (m: Matrix2) => m.map((row) => row.map((p) => p.toCanonical(['a', 'b'])));
  expect(canonical(multiply(multiply(generators[0], generators[1]), generators[0]))).toEqual(
    canonical(multiply(multiply(generators[1], generators[0]), generators[1])),
  );
  for (const matrix of generators) {
    const square = multiply(matrix, matrix);
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        expect(
          square[i][j].sub(matrix[i][j].mul(a.add(b))).add(identity[i][j].mul(a).mul(b)).isZero,
        ).toBe(true);
      }
    }
  }
  expect(
    multiply(generators[0], generators[1])[0][0]
      .add(multiply(generators[0], generators[1])[1][1])
      .equals(a.mul(b)),
  ).toBe(true);
  const schurs = table.schurElements;
  const cofactors = [schurs[1].mul(schurs[2]), schurs[0].mul(schurs[2]), schurs[0].mul(schurs[1])];
  const denominator = schurs[0].mul(cofactors[0]);
  const words: number[][] = [[]];
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (word.length < 6) {
      words.push([...word, 0], [...word, 1]);
    }
    const matrix = word.reduce((value, s) => multiply(value, generators[s]), identity);
    const traces = [b.pow(word.length), matrix[0][0].add(matrix[1][1]), a.pow(word.length)];
    const weighted = traces.reduce((sum, trace, j) => sum.add(trace.mul(cofactors[j])), P.of(0));
    expect(weighted.equals(H.T(word).coefficient([]).mul(denominator))).toBe(true);
  }
  expect(words).toHaveLength(127);
});

it('pins the identity-coefficient trace and its dual standard basis for general roots', () => {
  const a = P.variable('a');
  const b = P.variable('b');
  const W = new api.Coxeter('A', 2);
  const H = new api.HeckeAlgebra(W, [
    [a, b],
    [a, b],
  ]);
  const words = api.allwords(W);
  const key = (word: readonly number[]): string => W.wordtoperm(word).join(',');
  for (const w of words) {
    for (const v of words) {
      let expected = P.of(0);
      if (key(v) === key([...w].reverse())) {
        expected = a.mul(b).neg().pow(w.length);
      }
      const value = H.basis(w).mul(H.basis(v)).coefficient([]);
      expect(value.equals(expected)).toBe(true);
      expect(value.equals(H.basis(v).mul(H.basis(w)).coefficient([]))).toBe(true);
    }
  }
});

it('depends on the ordered-root ratio and preserves the standard trace under common scaling', () => {
  const W = new api.Coxeter('A', 3);
  const a = P.variable('a');
  const b = P.variable('b');
  const z = P.variable('z');
  const vector = (x: Polynomial, y: Polynomial) =>
    api.schurElements(
      new api.HeckeAlgebra(
        W,
        W.rank.map(() => [x, y] as const),
      ),
    );
  expect(vector(a.mul(z), b.mul(z))).toEqual(vector(a, b));
  const v = P.variable('v');
  expect(vector(v, v.pow(-1).neg())).toEqual(vector(v.pow(2), P.of(-1)));
});

it('exchanges transposed partitions when the two quadratic roots swap', () => {
  const W = new api.Coxeter('A', 4);
  const a = P.variable('a');
  const b = P.variable('b');
  const table = (x: Polynomial, y: Polynomial) =>
    api.heckeCharacterTable(
      new api.HeckeAlgebra(
        W,
        W.rank.map(() => [x, y] as const),
      ),
    );
  const first = table(a, b);
  const second = table(b, a);
  for (const [i, parameter] of first.rowParameters.entries()) {
    if (parameter.family !== 'A') {
      throw new Error('Expected A parameter');
    }
    const { partition } = parameter;
    const transpose = Array.from(
      { length: partition[0] },
      (_, column) => partition.filter((part) => part > column).length,
    );
    const index = second.rowParameters.findIndex(
      (p) => p.family === 'A' && p.partition.join(',') === transpose.join(','),
    );
    expect(first.schurElement(i).equals(second.schurElement(index))).toBe(true);
  }
});

it('gives order divided by degree and the exact ordinary trace decomposition for S6', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 5), 1));
  const schurs = table.schurElements.map((s) => s.evaluate({}));
  for (const [i, s] of schurs.entries()) {
    const dimension = table.value(i, 0).evaluate({}).toBigInt();
    expect(s.equals(new api.Rational(table.order, dimension))).toBe(true);
  }
  for (let j = 0; j < table.columnLabels.length; j++) {
    const trace = schurs.reduce(
      (sum, s, i) => sum.add(table.value(i, j).evaluate({}).div(s)),
      new api.Rational(0),
    );
    let expected = 0;
    if (j === 0) {
      expected = 1;
    }
    expect(trace.equals(expected)).toBe(true);
  }
});

it('computes and caches one rank-19 Schur element independently of either complete matrix or vector', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 19)));
  const trace = vi.spyOn(api.HeckeCharacterTable.prototype, 'values', 'get');
  const vector = vi.spyOn(api.HeckeCharacterTable.prototype, 'schurElements', 'get');
  const single = vi.spyOn(kernel, 'typeASchurElement');
  try {
    const row = table.rowLabels.indexOf('(20)');
    const value = table.schurElement(row);
    expect(value.evaluate({ q: 1 }).toBigInt()).toBe(2432902008176640000n);
    expect(table.schurElement(row)).toBe(value);
    expect(single).toHaveBeenCalledTimes(1);
    expect(trace).not.toHaveBeenCalled();
    expect(vector).not.toHaveBeenCalled();
  } finally {
    single.mockRestore();
    vector.mockRestore();
    trace.mockRestore();
  }
});

it('keeps vanishing Schur elements exact and applies unit guards only to Schur operations', () => {
  const W = new api.Coxeter('A', 2);
  const minus = api.schurElements(new api.HeckeAlgebra(W, -1));
  expect(minus.map((s) => s.toString())).toEqual(['0', '-1', '0']);
  const q = P.variable('q');
  const pairs: readonly api.HeckeParameterPair[] = [
    [0, -1],
    [q, 0],
    [q.add(1), -1],
    [1, q.add(1)],
  ];
  for (const pair of pairs) {
    const table = api.heckeCharacterTable(
      new api.HeckeAlgebra(
        W,
        W.rank.map(() => pair),
      ),
    );
    const value = table.value(2, 1);
    expect(() => table.schurElement(-1)).toThrow(/indices/);
    expect(() => table.schurElement(0)).toThrow(/Laurent-monomial/);
    expect(() => table.schurElements).toThrow(/Laurent-monomial/);
    expect(table.value(2, 1)).toBe(value);
  }
});

it('checks row indices, freezes the cached vector, and handles the trivial group', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('A', 1)));
  for (const row of [-1, 0.5, NaN, Infinity, 2]) {
    expect(() => table.schurElement(row)).toThrow(RangeError);
  }
  expect(Object.isFrozen(table.schurElements)).toBe(true);
  expect(table.schurElements).toBe(table.schurElements);
  const trivial = api.schurElements(new api.HeckeAlgebra(new api.Coxeter([])));
  expect(trivial.map((s) => s.toString())).toEqual(['1']);
  expect(api.schurElements(new api.HeckeAlgebra(new api.Coxeter('F', 4)))).toHaveLength(25);
  expect(() =>
    api.schurElements(
      new api.HeckeAlgebra(
        new api.Coxeter([
          [2, 0],
          [0, 2],
        ]),
      ),
    ),
  ).toThrow(RangeError);
});
