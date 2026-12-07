import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';

const P = api.MultivariateLaurentPolynomial;
type Polynomial = api.MultivariateLaurentPolynomial;

function algebra(rank: number): api.HeckeAlgebra {
  return new api.HeckeAlgebra(
    new api.Coxeter('B', rank),
    Array.from({ length: rank }, (_, i) => {
      if (i === 0) {
        return [P.variable('Q'), -1] as const;
      }
      return [P.variable('q'), -1] as const;
    }),
  );
}

it('pins the complete B2 standard-trace Schur vector in bipartition order', () => {
  const table = api.heckeCharacterTable(algebra(2));
  const Q = P.variable('Q'),
    q = P.variable('q'),
    qi = q.pow(-1),
    Qi = Q.pow(-1);
  const expected = [
    qi.mul(q.add(1)).mul(Q.add(1)).mul(Q.mul(qi).add(1)),
    Q.add(Qi).add(q).add(qi),
    qi.mul(q.add(1)).mul(Qi.add(1)).mul(Qi.mul(qi).add(1)),
    q.add(1).mul(Q.add(1)).mul(Q.mul(q).add(1)),
    q.add(1).mul(Qi.add(1)).mul(Qi.mul(q).add(1)),
  ];
  expect(table.rowLabels).toEqual(['11.', '1.1', '.11', '2.', '.2']);
  expect(table.schurElements.map((s) => s.toCanonical(['Q', 'q']))).toEqual(
    expected.map((s) => s.toCanonical(['Q', 'q'])),
  );
});

it('recovers all four B3 linear Schur elements by weighted group enumeration', () => {
  const H = algebra(3),
    table = api.heckeCharacterTable(H),
    words = api.allwords(H.group);
  for (const [label, special, chain] of [
    ['3.', 0, 0],
    ['111.', 0, 1],
    ['.3', 1, 0],
    ['.111', 1, 1],
  ] as const) {
    let expected = P.of(0);
    for (const word of words) {
      let weight = P.of(1);
      for (const s of word) {
        const roots = H.parameters[s];
        let eigenvalue: Polynomial;
        if (s === 0) {
          eigenvalue = roots[special];
        } else {
          eigenvalue = roots[chain];
        }
        weight = weight.mul(eigenvalue.pow(2)).mul(roots[0].mul(roots[1]).neg().pow(-1));
      }
      expected = expected.add(weight);
    }
    expect(table.schurElement(table.rowLabels.indexOf(label)).equals(expected)).toBe(true);
  }
});

it('depends on the two ordered-root ratios and is invariant under independent common scaling', () => {
  const H = algebra(3),
    x = P.variable('x'),
    y = P.variable('y');
  const scaled = new api.HeckeAlgebra(
    H.group,
    H.parameters.map((pair, i) => {
      let scale = y;
      if (i === 0) {
        scale = x;
      }
      return [pair[0].mul(scale), pair[1].mul(scale)] as const;
    }),
  );
  expect(api.schurElements(scaled)).toEqual(api.schurElements(H));
  const v = P.variable('v'),
    w = P.variable('w');
  const normalized = new api.HeckeAlgebra(H.group, [
    [v, v.pow(-1).neg()],
    [w, w.pow(-1).neg()],
    [w, w.pow(-1).neg()],
  ]);
  const standard = new api.HeckeAlgebra(H.group, [
    [v.pow(2), -1],
    [w.pow(2), -1],
    [w.pow(2), -1],
  ]);
  expect(api.schurElements(normalized)).toEqual(api.schurElements(standard));
});

it('swaps bipartition components or transposes them when the respective roots exchange', () => {
  const H = algebra(4),
    base = api.heckeCharacterTable(H);
  const swapped = (special: boolean) =>
    api.heckeCharacterTable(
      new api.HeckeAlgebra(
        H.group,
        H.parameters.map((pair, i) => {
          if ((i === 0) === special) {
            return [pair[1], pair[0]] as const;
          }
          return pair;
        }),
      ),
    );
  const first = swapped(true),
    second = swapped(false);
  const transpose = (partition: readonly number[]): readonly number[] => {
    if (partition.length === 0) {
      return [];
    }
    return Array.from({ length: partition[0] }, (_, j) => partition.filter((n) => n > j).length);
  };
  for (const [i, parameter] of base.rowParameters.entries()) {
    if (parameter.family !== 'B') {
      throw new Error('Expected B parameter');
    }
    const pair = parameter.bipartition;
    const reversed = JSON.stringify([pair[1], pair[0]]),
      conjugate = JSON.stringify(pair.map(transpose));
    const j = first.rowParameters.findIndex(
      (p) => p.family === 'B' && JSON.stringify(p.bipartition) === reversed,
    );
    const k = second.rowParameters.findIndex(
      (p) => p.family === 'B' && JSON.stringify(p.bipartition) === conjugate,
    );
    expect(base.schurElement(i).equals(first.schurElement(j))).toBe(true);
    expect(base.schurElement(i).equals(second.schurElement(k))).toBe(true);
  }
});

it('checks the exact ordinary B6 trace expansion and order divided by dimension', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('B', 6), 1));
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

it('computes a rank-15 group-algebra Schur element lazily and caches the selected row', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('B', 15), 1));
  const traces = vi.spyOn(api.HeckeCharacterTable.prototype, 'values', 'get');
  const vector = vi.spyOn(api.HeckeCharacterTable.prototype, 'schurElements', 'get');
  try {
    const row = table.rowLabels.indexOf('(15).'),
      first = table.schurElement(row);
    expect(first.evaluate({}).toBigInt()).toBe(42849873690624000n);
    expect(table.schurElement(row)).toBe(first);
    expect(traces).not.toHaveBeenCalled();
    expect(vector).not.toHaveBeenCalled();
  } finally {
    traces.mockRestore();
    vector.mockRestore();
  }
});

it('preserves the Schur vectors and input frame on B/C and reordered roots', () => {
  const W = new api.Coxeter('B', 4),
    order = [2, 0, 3, 1];
  const reordered = new api.Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const input = (group: api.Coxeter): api.HeckeAlgebra => {
    const frame = group.cartantype[0][1];
    return new api.HeckeAlgebra(
      group,
      group.rank.map((i) => {
        if (i === frame[0]) {
          return [P.variable('Q'), -1] as const;
        }
        return [P.variable('q'), -1] as const;
      }),
    );
  };
  const original = api.schurElements(input(W));
  for (const group of [reordered, new api.Coxeter('C', 4)]) {
    const H = input(group),
      table = api.heckeCharacterTable(H);
    expect(table.algebra).toBe(H);
    expect(table.schurElements).toEqual(original);
  }
});

it('guards all four unit roots while retaining character traces and exact vanishing elements', () => {
  const W = new api.Coxeter('B', 2),
    Q = P.variable('Q'),
    q = P.variable('q');
  const roots: readonly (readonly api.HeckeParameterPair[])[] = [
    [
      [0, -1],
      [q, -1],
    ],
    [
      [Q, 0],
      [q, -1],
    ],
    [
      [Q, -1],
      [0, -1],
    ],
    [
      [Q, -1],
      [q, 0],
    ],
    [
      [Q.add(1), -1],
      [q, -1],
    ],
    [
      [Q, -1],
      [q.add(1), -1],
    ],
  ];
  for (const parameters of roots) {
    const table = api.heckeCharacterTable(new api.HeckeAlgebra(W, parameters));
    const trace = table.value(0, 0);
    expect(() => table.schurElement(-1)).toThrow(/indices/);
    expect(() => table.schurElement(0)).toThrow(/Laurent-monomial/);
    expect(() => table.schurElements).toThrow(/Laurent-monomial/);
    expect(table.value(0, 0)).toBe(trace);
  }
  const singular = api.schurElements(
    new api.HeckeAlgebra(W, [
      [Q, -1],
      [-1, -1],
    ]),
  );
  expect(singular.map((s) => s.toCanonical(['Q']))).toEqual([
    [],
    [
      [[-1], '1'],
      [[0], '-2'],
      [[1], '1'],
    ],
    [],
    [],
    [],
  ]);
});
