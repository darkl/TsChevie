import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';

const P = api.MultivariateLaurentPolynomial;
type Polynomial = api.MultivariateLaurentPolynomial;

function algebra(rank: number, a: Polynomial, b: Polynomial): api.HeckeAlgebra {
  return new api.HeckeAlgebra(
    new api.Coxeter('D', rank),
    Array.from({ length: rank }, () => [a, b] as const),
  );
}

it('keeps both split D4 labels with their full, equal Schur elements', () => {
  const q = P.variable('q');
  const table = api.heckeCharacterTable(algebra(4, q, P.of(-1)));
  const common = q.add(1).pow(4).mul(q.pow(2).add(1).pow(2));
  for (const [label, parts, shift] of [
    ['2', [2], -2],
    ['11', [1, 1], -6],
  ] as const) {
    const plus = table.rowLabels.indexOf(label + '+');
    const minus = table.rowLabels.indexOf(label + '-');
    expect(plus).not.toBe(minus);
    expect(table.rowParameters[plus]).toEqual({
      family: 'D',
      bipartition: [parts, parts],
      degeneracy: 0,
    });
    expect(table.rowParameters[minus]).toEqual({
      family: 'D',
      bipartition: [parts, parts],
      degeneracy: 1,
    });
    const expected = common.mul(q.pow(shift)).toCanonical(['q']);
    expect(table.schurElement(plus).toCanonical(['q'])).toEqual(expected);
    expect(table.schurElement(minus).toCanonical(['q'])).toEqual(expected);
  }
});

it('recovers the trivial and sign D4 Schur elements by weighted group enumeration', () => {
  const q = P.variable('q');
  const H = algebra(4, q, P.of(-1));
  const table = api.heckeCharacterTable(H);
  const words = api.allwords(H.group);
  let poincare = P.of(0);
  let sign = P.of(0);
  for (const word of words) {
    poincare = poincare.add(q.pow(word.length));
    sign = sign.add(q.pow(-word.length));
  }
  expect(words).toHaveLength(192);
  expect(table.schurElement(table.rowLabels.indexOf('.4')).equals(poincare)).toBe(true);
  expect(table.schurElement(table.rowLabels.indexOf('.1111')).equals(sign)).toBe(true);
});

it('depends on the ordered-root ratio and preserves normalized generators', () => {
  const a = P.variable('a');
  const b = P.variable('b');
  const z = P.variable('z');
  expect(api.schurElements(algebra(6, a.mul(z), b.mul(z)))).toEqual(
    api.schurElements(algebra(6, a, b)),
  );
  const v = P.variable('v');
  expect(api.schurElements(algebra(4, v, v.pow(-1).neg()))).toEqual(
    api.schurElements(algebra(4, v.pow(2), P.of(-1))),
  );
});

it('gives the exact order divided by dimension and ordinary trace expansion for D6', () => {
  const table = api.heckeCharacterTable(algebra(6, P.of(1), P.of(-1)));
  const schurs = table.schurElements.map((s) => s.evaluate({}));
  for (const [i, s] of schurs.entries()) {
    expect(s.equals(new api.Rational(table.order, table.value(i, 0).evaluate({}).toBigInt()))).toBe(
      true,
    );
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

it('preserves the D6 frame, labels and cached immutable Schur vector', () => {
  const W = new api.Coxeter('D', 6);
  const order = [4, 0, 3, 5, 1, 2];
  const moved = new api.Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const H = new api.HeckeAlgebra(moved);
  const table = api.heckeCharacterTable(H);
  const expected = api.heckeCharacterTable(new api.HeckeAlgebra(W));
  const first = table.schurElement(0);
  expect(table.algebra).toBe(H);
  expect(table.rowParameters).toEqual(expected.rowParameters);
  expect(table.rowLabels).toEqual(expected.rowLabels);
  expect(table.schurElements).toEqual(expected.schurElements);
  expect(table.schurElements[0]).toBe(first);
  expect(table.schurElements).toBe(table.schurElements);
  expect(Object.isFrozen(table.schurElements)).toBe(true);
});

it('retains exact zeros and the isolated -8 Schur element at q=-1', () => {
  const table = api.heckeCharacterTable(algebra(4, P.of(-1), P.of(-1)));
  const zero = table.schurElement(0);
  expect(zero.isZero).toBe(true);
  expect(table.schurElement(0)).toBe(zero);
  const expected = table.rowLabels.map((label) => {
    if (label === '1.21') {
      return '-8';
    }
    return '0';
  });
  expect(table.schurElements[0]).toBe(zero);
  expect(table.schurElements.map((s) => s.toString())).toEqual(expected);
});

it('guards the unit roots and row indices independently of D character traces', () => {
  const q = P.variable('q');
  const roots: readonly api.HeckeParameterPair[] = [
    [0, -1],
    [q, 0],
    [q.add(1), -1],
    [1, q.add(1)],
  ];
  for (const pair of roots) {
    const W = new api.Coxeter('D', 4);
    const table = api.heckeCharacterTable(
      new api.HeckeAlgebra(
        W,
        W.rank.map(() => pair),
      ),
    );
    const trace = table.value(0, 0);
    expect(() => table.schurElement(-1)).toThrow(/indices/);
    expect(() => table.schurElement(0)).toThrow(/Laurent-monomial/);
    expect(() => table.schurElements).toThrow(/Laurent-monomial/);
    expect(table.value(0, 0)).toBe(trace);
  }
});

it('computes one rank-15 Schur element without a complete vector or character matrix', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 15)));
  const values = vi.spyOn(api.HeckeCharacterTable.prototype, 'values', 'get');
  const vector = vi.spyOn(api.HeckeCharacterTable.prototype, 'schurElements', 'get');
  try {
    const row = table.rowLabels.indexOf('.(15)');
    const value = table.schurElement(row);
    expect(value.evaluate({ q: 1 }).toBigInt()).toBe(21424936845312000n);
    expect(table.schurElement(row)).toBe(value);
    expect(values).not.toHaveBeenCalled();
    expect(vector).not.toHaveBeenCalled();
  } finally {
    vector.mockRestore();
    values.mockRestore();
  }
});

it('keeps both rank-12 split constituents at order divided by their dimension 462', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 12), 1));
  const rows = table.rowParameters.flatMap((p, i) => {
    if (p.family === 'D' && p.degeneracy !== undefined && p.bipartition[0].join(',') === '6') {
      return [i];
    }
    return [];
  });
  expect(rows).toHaveLength(2);
  for (const row of rows) {
    expect(table.schurElement(row).evaluate({}).toBigInt()).toBe(2123366400n);
  }
});
