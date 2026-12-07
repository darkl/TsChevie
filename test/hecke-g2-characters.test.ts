import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';

const P = api.MultivariateLaurentPolynomial;

function unequal(): api.HeckeAlgebra {
  const u = P.variable('u');
  const v = P.variable('v');
  return new api.HeckeAlgebra(new api.Coxeter('G', 2), [
    [u.pow(2), -1],
    [v.pow(2), -1],
  ]);
}

it('pins equal-parameter reflection labels and the two distinct two-dimensional traces', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('G', 2)));
  const q = P.variable('q');
  expect(table.rowLabels).toEqual([
    '\\phi_{1,0}',
    '\\phi_{1,6}',
    "\\phi_{1,3}'",
    "\\phi_{1,3}''",
    '\\phi_{2,1}',
    '\\phi_{2,2}',
  ]);
  expect(table.columnLabels).toEqual([
    'A_0',
    '\\tilde A_1',
    'A_1',
    'G_2',
    'A_2',
    'A_1+\\tilde A_1',
  ]);
  expect(table.value(2, 1).equals(q)).toBe(true);
  expect(table.value(2, 2).equals(-1)).toBe(true);
  expect(table.value(3, 1).equals(-1)).toBe(true);
  expect(table.value(3, 2).equals(q)).toBe(true);
  expect(table.value(4, 3).equals(q)).toBe(true);
  expect(table.value(5, 3).equals(q.neg())).toBe(true);
  expect(table.value(4, 5).equals(q.pow(3).mul(-2))).toBe(true);
});

it('uses independent squared parameters and swaps only the two-dimensional rows with the root sign', () => {
  const H = unequal();
  const uv = P.variable('u').mul(P.variable('v'));
  const positive = api.heckeCharacterTable(H);
  const options = { rootProduct: uv.neg() };
  const negative = new api.HeckeCharacterTable(H, options);
  options.rootProduct = uv;
  expect(positive.value(4, 3).equals(uv.neg())).toBe(true);
  expect(negative.value(4, 3).equals(uv)).toBe(true);
  for (let row = 0; row < 4; row++) {
    expect(positive.values[row]).toEqual(negative.values[row]);
  }
  expect(positive.values[4]).toEqual(negative.values[5]);
  expect(positive.values[5]).toEqual(negative.values[4]);
});

it('preserves native equal and cubic root conventions before explicit root-product hints', () => {
  const q = P.variable('q');
  const W = new api.Coxeter('G', 2);
  const equal = api.heckeCharacterTable(new api.HeckeAlgebra(W, q.pow(2)), {
    rootProduct: q.pow(2),
  });
  expect(equal.value(4, 3).equals(q.pow(2))).toBe(true);
  for (const pairs of [
    [
      [q.pow(3), -1],
      [q, -1],
    ],
    [
      [q, -1],
      [q.pow(3), -1],
    ],
  ] as const) {
    const table = api.heckeCharacterTable(new api.HeckeAlgebra(W, pairs));
    expect(table.value(4, 3).equals(q.pow(2))).toBe(true);
  }
});

it('transports paired roots and independent parameters in a reversed G2 frame', () => {
  const H = unequal();
  const order = [1, 0];
  const moved = new api.Coxeter(order.map((i) => order.map((j) => H.group.cartan[i][j])));
  const movedH = new api.HeckeAlgebra(
    moved,
    order.map((i) => H.parameters[i]),
  );
  const table = api.heckeCharacterTable(movedH);
  const expected = api.heckeCharacterTable(H);
  expect(table.algebra).toBe(movedH);
  expect(table.rowParameters).toEqual(expected.rowParameters);
  expect(table.columnParameters).toEqual(expected.columnParameters);
  expect(table.classWords).toEqual(expected.classWords.map((w) => w.map((i) => order[i])));
  expect(table.values).toEqual(expected.values);
});

it('satisfies ordinary row and column orthogonality at the group algebra', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('G', 2), 1));
  const entries = table.values.map((row) => row.map((p) => p.evaluate({}).toBigInt()));
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      let expected = 0n;
      if (i === j) {
        expected = table.order;
      }
      expect(entries[i].reduce((n, x, k) => n + x * entries[j][k] * table.classSizes[k], 0n)).toBe(
        expected,
      );
      if (i === j) {
        expected = table.centralizers[i];
      }
      expect(entries.reduce((n, row) => n + row[i] * row[j], 0n)).toBe(expected);
    }
  }
});

it('scales class-word traces by the number of occurrences of each reflection', () => {
  const H = unequal();
  const factors = [P.variable('s'), P.variable('t')];
  const scaled = api.heckeCharacterTable(
    new api.HeckeAlgebra(
      H.group,
      H.parameters.map((p, i) => [p[0].mul(factors[i]), p[1].mul(factors[i])] as const),
    ),
  );
  const table = api.heckeCharacterTable(H);
  for (const [j, word] of table.classWords.entries()) {
    let scale = P.of(1);
    for (const i of word) {
      scale = scale.mul(factors[i]);
    }
    for (let i = 0; i < table.rowLabels.length; i++) {
      expect(scaled.value(i, j).equals(table.value(i, j).mul(scale))).toBe(true);
    }
  }
});

it('extracts large rational square roots exactly without number conversion', () => {
  const u = P.variable('u');
  const v = P.variable('v');
  const n = 2n ** 80n + 3n;
  const H = new api.HeckeAlgebra(new api.Coxeter('G', 2), [
    [u.pow(2).mul(n * n), -1],
    [v.pow(2), -1],
  ]);
  expect(api.heckeCharacterTable(H).value(4, 3).equals(u.mul(v).mul(-n))).toBe(true);
});

it('validates chosen polynomial roots and identifies coefficient extensions before evaluating traces', () => {
  const u = P.variable('u');
  const v = P.variable('v');
  const W = new api.Coxeter('G', 2);
  const missing = api.heckeCharacterTable(
    new api.HeckeAlgebra(W, [
      [u, -1],
      [v, -1],
    ]),
  );
  expect(missing.rowLabels).toHaveLength(6);
  expect(() => missing.value(-1, 0)).toThrow(/indices/);
  expect(() => missing.values).toThrow(/square root.*Laurent|squared parameters/);
  const invalid = api.heckeCharacterTable(unequal(), { rootProduct: u });
  expect(() => invalid.values).toThrow(/rootProduct.*square|square root/);
  const r = u.add(1).mul(v.add(1));
  const table = api.heckeCharacterTable(
    new api.HeckeAlgebra(W, [
      [u.add(1).pow(2), -1],
      [v.add(1).pow(2), -1],
    ]),
    { rootProduct: r },
  );
  expect(table.value(4, 3).equals(r.neg())).toBe(true);
});

it('keeps metadata and immutable traces independent of basis and Schur construction', () => {
  const standard = vi.spyOn(api.HeckeAlgebra.prototype, 'basis');
  const cprime = vi.spyOn(api.KazhdanLusztigBasis.prototype, 'basis');
  try {
    const table = api.heckeCharacterTable(unequal());
    expect(Object.isFrozen(table)).toBe(true);
    expect(table.values).toBe(table.values);
    const traces = table.values;
    expect(table.schurElement(0)).toBe(table.schurElements[0]);
    expect(table.schurElements).toHaveLength(table.rowLabels.length);
    expect(table.values).toBe(traces);
    expect(standard).not.toHaveBeenCalled();
    expect(cprime).not.toHaveBeenCalled();
    for (const bad of [-1, 0.5, NaN, Infinity, 6]) {
      expect(() => table.value(bad, 0)).toThrow(/indices/);
      expect(() => table.value(0, bad)).toThrow(/indices/);
      expect(() => table.schurElement(bad)).toThrow(/indices/);
    }
  } finally {
    cprime.mockRestore();
    standard.mockRestore();
  }
});

// Fold u=w, v=+/-w into q=w^2; every character term must have even total degree.
function equalParameterPolynomial(value: api.MultivariateLaurentPolynomial, negateV: boolean) {
  return new P(
    value.terms.map((term) => {
      let degree = 0;
      let coefficient = term.coefficient;
      for (const [name, exponent] of term.powers) {
        expect(name === 'u' || name === 'v').toBe(true);
        degree += exponent;
        if (negateV && name === 'v' && exponent % 2 !== 0) {
          coefficient = coefficient.neg();
        }
      }
      expect(degree % 2).toBe(0);

      return { powers: [['q', degree / 2] as const], coefficient };
    }),
  );
}

it('specializes compatible root lifts coefficientwise to equal parameters and the labeled group table', () => {
  const H = unequal();
  const uv = P.variable('u').mul(P.variable('v'));
  const generic = api.heckeCharacterTable(H);
  const other = api.heckeCharacterTable(H, { rootProduct: uv.neg() });
  const equal = api.heckeCharacterTable(new api.HeckeAlgebra(H.group));
  const expected = equal.values.map((row) => row.map((p) => p.toCanonical(['q'])));
  expect(
    generic.values.map((row) =>
      row.map((p) => equalParameterPolynomial(p, true).toCanonical(['q'])),
    ),
  ).toEqual(expected);
  expect(
    other.values.map((row) =>
      row.map((p) => equalParameterPolynomial(p, false).toCanonical(['q'])),
    ),
  ).toEqual(expected);

  const group = api.heckeCharacterTable(new api.HeckeAlgebra(H.group, 1));
  const ordinary = group.values.map((row) => row.map((p) => p.toCanonical([])));
  expect(
    generic.values.map((row) => row.map((p) => P.of(p.evaluate({ u: 1, v: -1 })).toCanonical([]))),
  ).toEqual(ordinary);
  expect(
    other.values.map((row) => row.map((p) => P.of(p.evaluate({ u: 1, v: 1 })).toCanonical([]))),
  ).toEqual(ordinary);
});
