import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { signedCharacter } from '../src/unipotent/classical/characters/SignedCharacters.js';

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

function generalB2(): api.HeckeCharacterTable {
  return api.heckeCharacterTable(
    new api.HeckeAlgebra(new api.Coxeter('B', 2), [
      [P.variable('A'), P.variable('B')],
      [P.variable('a'), P.variable('b')],
    ]),
  );
}

it('pins the B2 bipartition order, minimal lifts and independent four-root traces', () => {
  const t = generalB2();
  expect(t.rowLabels).toEqual(['11.', '1.1', '.11', '2.', '.2']);
  expect(t.columnLabels).toEqual(t.rowLabels);
  expect(t.classWords).toEqual([[], [0], [0, 1, 0, 1], [1], [0, 1]]);
  const A = P.variable('A'),
    B = P.variable('B'),
    a = P.variable('a'),
    b = P.variable('b');
  const abAB = A.mul(B).mul(a).mul(b);
  const linear = (special: Polynomial, chain: Polynomial) => [
    P.of(1),
    special,
    special.mul(chain).pow(2),
    chain,
    special.mul(chain),
  ];
  expect(t.values).toEqual([
    linear(A, b),
    [P.of(2), A.add(B), abAB.mul(-2), a.add(b), P.of(0)],
    linear(B, b),
    linear(A, a),
    linear(B, a),
  ]);
});

it('checks the two-dimensional B2 representation and four-braid independently', () => {
  const table = generalB2();
  const A = P.variable('A'),
    B = P.variable('B'),
    a = P.variable('a'),
    b = P.variable('b');
  const z = P.of(0),
    one = P.of(1),
    denominator = A.sub(B);
  const S: Matrix2 = [
    [A, z],
    [z, B],
  ];
  // M/(A-B) is T_1; clearing denominators keeps every assertion polynomial.
  const M: Matrix2 = [
    [B.mul(a.add(b)).neg(), one],
    [
      A.mul(a)
        .add(B.mul(b))
        .mul(A.mul(b).add(B.mul(a)))
        .neg(),
      A.mul(a.add(b)),
    ],
  ];
  const SM = multiply(S, M),
    MS = multiply(M, S);
  expect(multiply(SM, SM)).toEqual(multiply(MS, MS));
  const square = multiply(M, M);
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      let constant = z;
      if (i === j) {
        constant = a.mul(b).mul(denominator.pow(2));
      }
      expect(square[i][j].sub(M[i][j].mul(a.add(b)).mul(denominator)).add(constant).isZero).toBe(
        true,
      );
    }
  }
  const I: Matrix2 = [
    [one, z],
    [z, one],
  ];
  for (const [column, word] of table.classWords.entries()) {
    const product = word.reduce((value, s) => {
      if (s === 0) {
        return multiply(value, S);
      }
      return multiply(value, M);
    }, I);
    const trace = product[0][0].add(product[1][1]);
    expect(
      trace.equals(table.value(1, column).mul(denominator.pow(word.filter((s) => s === 1).length))),
    ).toBe(true);
  }
});

it('specializes to the signed-permutation table with exact B4 row orthogonality', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('B', 4), 1));
  const values = table.values.map((row) => row.map((p) => p.evaluate({}).toBigInt()));
  for (const [i, row] of table.rowParameters.entries()) {
    expect(row.family).toBe('B');
    if (row.family !== 'B') {
      throw new Error('Expected B parameter');
    }
    for (const [j, column] of table.columnParameters.entries()) {
      if (column.family !== 'B') {
        throw new Error('Expected B parameter');
      }
      expect(values[i][j]).toBe(signedCharacter(row.bipartition, column.bipartition));
    }
    for (let j = 0; j < values.length; j++) {
      const inner = values[i].reduce(
        (sum, x, k) => sum + x * values[j][k] * table.classSizes[k],
        0n,
      );
      let expected = 0n;
      if (i === j) {
        expected = table.order;
      }
      expect(inner).toBe(expected);
    }
  }
});

it('is separately homogeneous in the special and chain quadratic roots', () => {
  const table = generalB2(),
    H = table.algebra;
  const x = P.variable('x'),
    y = P.variable('y');
  const scaled = api.heckeCharacterTable(
    new api.HeckeAlgebra(
      H.group,
      H.parameters.map((pair, i) => {
        let scale = y;
        if (i === 0) {
          scale = x;
        }
        return [pair[0].mul(scale), pair[1].mul(scale)] as const;
      }),
    ),
  );
  for (let i = 0; i < table.rowLabels.length; i++) {
    for (const [j, word] of table.classWords.entries()) {
      const special = word.filter((s) => s === 0).length;
      expect(
        scaled.value(i, j).equals(
          table
            .value(i, j)
            .mul(x.pow(special))
            .mul(y.pow(word.length - special)),
        ),
      ).toBe(true);
    }
  }
});

it('retains generic traces at zero, repeated and polynomial roots without division', () => {
  const reference = generalB2();
  for (const values of [
    { A: 0, B: 0, a: 0, b: 0 },
    { A: 1, B: 1, a: 1, b: 1 },
    { A: 2, B: 0, a: 0, b: 3 },
  ]) {
    const direct = api.heckeCharacterTable(
      new api.HeckeAlgebra(reference.algebra.group, [
        [values.A, values.B],
        [values.a, values.b],
      ]),
    );
    expect(direct.values.map((row) => row.map((p) => p.evaluate({}).toString()))).toEqual(
      reference.values.map((row) => row.map((p) => p.evaluate(values).toString())),
    );
  }
});

it('preserves B/C character conventions in a reordered simple-root frame', () => {
  const W = new api.Coxeter('B', 4),
    order = [2, 0, 3, 1];
  const reordered = new api.Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const Q = P.variable('Q'),
    q = P.variable('q');
  const input = (group: api.Coxeter) => {
    const frame = group.cartantype[0][1];
    return new api.HeckeAlgebra(
      group,
      group.rank.map((i) => {
        if (i === frame[0]) {
          return [Q, -1] as const;
        }
        return [q, -1] as const;
      }),
    );
  };
  const base = api.heckeCharacterTable(input(W)),
    table = api.heckeCharacterTable(input(reordered));
  expect(table.values).toEqual(base.values);
  expect(table.rowParameters).toEqual(base.rowParameters);
  expect(table.classWords).toEqual(
    base.classWords.map((word) => word.map((s) => order.indexOf(s))),
  );
  const dual = api.heckeCharacterTable(input(new api.Coxeter('C', 4)));
  expect(dual.values).toEqual(base.values);
});

it('prepares immutable rank-15 metadata independently of trace and basis computation', () => {
  const H = new api.HeckeAlgebra(new api.Coxeter('B', 15));
  const pow = vi.spyOn(P.prototype, 'pow'),
    standard = vi.spyOn(api.HeckeAlgebra.prototype, 'basis');
  try {
    const table = api.heckeCharacterTable(H);
    expect(table.order).toBe(42849873690624000n);
    expect(table.rowLabels).toHaveLength(3956);
    expect(table.rowLabels).toContain('(15).');
    expect(table.classSizes.reduce((sum, size) => sum + size, 0n)).toBe(table.order);
    expect(Object.isFrozen(table.rowParameters) && Object.isFrozen(table.rowLabels)).toBe(true);
    expect(pow).not.toHaveBeenCalled();
    expect(standard).not.toHaveBeenCalled();
  } finally {
    pow.mockRestore();
    standard.mockRestore();
  }
});

it('keeps type-A Schur support and checks indices independently of B trace access', () => {
  const t = generalB2();
  for (const i of [-1, 0.5, NaN, Infinity, 5]) {
    expect(() => t.value(i, 0)).toThrow(RangeError);
    expect(() => t.value(0, i)).toThrow(RangeError);
  }
  expect(() => t.schurElements).toThrow(/type.A/);
  expect(() => t.schurElement(0)).toThrow(/type.A/);
  expect(t.value(1, 0).equals(2)).toBe(true);
});
