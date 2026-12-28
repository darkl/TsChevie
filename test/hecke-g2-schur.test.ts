import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as G2Values from '../src/hecke/characters/G2CharacterValues.js';

const P = api.MultivariateLaurentPolynomial;

function unequal(): api.HeckeAlgebra {
  const u = P.variable('u');
  const v = P.variable('v');
  return new api.HeckeAlgebra(new api.Coxeter('G', 2), [
    [u.pow(2), -1],
    [v.pow(2), -1],
  ]);
}

it('pins equal-parameter two-dimensional labels and linear Schurs by Weyl enumeration', () => {
  const H = new api.HeckeAlgebra(new api.Coxeter('G', 2));
  const table = api.heckeCharacterTable(H);
  const q = P.variable('q');
  let trivial = P.of(0);
  let sign = P.of(0);
  for (const word of api.allwords(H.group)) {
    trivial = trivial.add(q.pow(word.length));
    sign = sign.add(q.pow(-word.length));
  }
  expect(table.schurElement(0).equals(trivial)).toBe(true);
  expect(table.schurElement(1).equals(sign)).toBe(true);
  expect(table.rowLabels.slice(4)).toEqual(['\\phi_{2,1}', '\\phi_{2,2}']);
  expect(table.schurElement(4).equals(q.add(q.pow(-1)).sub(1).mul(6))).toBe(true);
  expect(table.schurElement(5).equals(q.add(q.pow(-1)).add(1).mul(2))).toBe(true);
});

it('shares native root hints with the standalone Schur API and swaps just the two-dimensional rows', () => {
  const H = unequal();
  const uv = P.variable('u').mul(P.variable('v'));
  const options = { rootProduct: uv.neg() };
  const other = api.heckeCharacterTable(H, options);
  options.rootProduct = uv;
  const base = api.heckeCharacterTable(H);
  expect(other.rowLabels).toEqual(base.rowLabels);
  expect(other.schurElements.slice(0, 4)).toEqual(base.schurElements.slice(0, 4));
  expect(other.schurElement(4)).toEqual(base.schurElement(5));
  expect(other.schurElement(5)).toEqual(base.schurElement(4));
  expect(api.schurElements(H, { rootProduct: uv.neg() })).toEqual(other.schurElements);
});

it('retains compatible normalized generators and separate common-root scaling', () => {
  const u = P.variable('u');
  const v = P.variable('v');
  const H = unequal();
  const normalized = new api.HeckeAlgebra(H.group, [
    [u, u.pow(-1).neg()],
    [v, v.pow(-1).neg()],
  ]);
  expect(api.schurElements(normalized)).toEqual(
    api.schurElements(H, { rootProduct: u.mul(v).neg() }),
  );
  const units = [P.variable('s'), P.variable('t')];
  const scaled = new api.HeckeAlgebra(
    H.group,
    H.parameters.map((p, i) => [p[0].mul(units[i]), p[1].mul(units[i])] as const),
  );
  expect(api.schurElements(scaled)).toEqual(api.schurElements(H));
});

it('preserves the actual paired-root frame and immutable Schur row/vector cache', () => {
  const H = unequal();
  const order = [1, 0];
  const W = new api.Coxeter(order.map((i) => order.map((j) => H.group.cartan[i][j])));
  const moved = new api.HeckeAlgebra(
    W,
    order.map((i) => H.parameters[i]),
  );
  const table = api.heckeCharacterTable(moved);
  const selected = table.schurElement(4);
  expect(table.algebra).toBe(moved);
  expect(table.rowLabels).toEqual(api.heckeCharacterTable(H).rowLabels);
  expect(table.schurElements).toEqual(api.schurElements(H));
  expect(table.schurElements[4]).toBe(selected);
  expect(table.schurElements).toBe(table.schurElements);
  expect(Object.isFrozen(table.schurElements)).toBe(true);
});

it('specializes to group order divided by dimension for all six ordinary labels', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('G', 2), 1));
  expect(table.schurElements.map((s) => s.toString())).toEqual(['12', '12', '12', '12', '6', '6']);
  expect(api.schurElements(unequal()).map((s) => s.evaluate({ u: 1, v: 1 }).toString())).toEqual([
    '12',
    '12',
    '12',
    '12',
    '6',
    '6',
  ]);
  for (const [row, schur] of table.schurElements.entries()) {
    const degree = table.value(row, 0).evaluate({}).toBigInt();
    expect(schur.evaluate({}).equals(new api.Rational(table.order, degree))).toBe(true);
  }
});

it('computes rational linear Schurs before a two-dimensional root extension is needed', () => {
  const u = P.variable('u');
  const v = P.variable('v');
  const H = new api.HeckeAlgebra(new api.Coxeter('G', 2), [
    [u, -1],
    [v, -1],
  ]);
  const table = api.heckeCharacterTable(H);
  const first = table.schurElement(0);
  expect(
    first.equals(
      u
        .add(1)
        .mul(v.add(1))
        .mul(u.mul(v).pow(2).add(u.mul(v)).add(1)),
    ),
  ).toBe(true);
  expect(table.schurElement(0)).toBe(first);
  expect(() => table.schurElement(4)).toThrow(/square root.*Laurent|squared parameters/);
  expect(() => table.schurElements).toThrow(/square root.*Laurent|squared parameters/);
  expect(() => table.values).toThrow(/square root.*Laurent|squared parameters/);
  const invalid = api.heckeCharacterTable(unequal(), { rootProduct: u });
  expect(() => invalid.schurElement(4)).toThrow(/rootProduct.*square/);
});

it('validates Schur units and row indices independently of cached character traces', () => {
  const q = P.variable('q');
  const pairs: readonly api.HeckeParameterPair[] = [
    [0, -1],
    [q, 0],
    [q.add(1), -1],
    [1, q.add(1)],
  ];
  for (const pair of pairs) {
    const H = new api.HeckeAlgebra(new api.Coxeter('G', 2), [pair, pair]);
    const table = api.heckeCharacterTable(H);
    const traces = table.values;
    expect(() => table.schurElement(0)).toThrow(/Laurent-monomial/);
    expect(() => table.schurElements).toThrow(/Laurent-monomial/);
    expect(table.values).toBe(traces);
    for (const row of [-1, 0.5, NaN, Infinity, 6]) {
      expect(() => table.schurElement(row)).toThrow(/indices/);
    }
  }
});

it('keeps exact zero Schurs cached at the nonsemisimple q=-1 specialization', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('G', 2), -1));
  const zero = table.schurElement(0);
  expect(zero.isZero).toBe(true);
  expect(table.schurElement(0)).toBe(zero);
  expect(table.schurElements[0]).toBe(zero);
  expect(table.schurElements.map((s) => s.toString())).toEqual(['0', '0', '0', '0', '-18', '-2']);
});

it('computes selected and full Schur data independently of the character matrix', () => {
  const values = vi.spyOn(G2Values, 'g2CharacterEvaluator');
  const vector = vi.spyOn(api.HeckeCharacterTable.prototype, 'schurElements', 'get');
  try {
    const table = api.heckeCharacterTable(unequal());
    const first = table.schurElement(0);
    expect(vector).not.toHaveBeenCalled();
    expect(values).not.toHaveBeenCalled();
    expect(table.schurElements[0]).toBe(first);
    expect(values).not.toHaveBeenCalled();
    const schurs = table.schurElements;
    expect(table.value(0, 0).equals(1)).toBe(true);
    expect(values).toHaveBeenCalledOnce();
    expect(table.schurElements).toBe(schurs);
  } finally {
    vector.mockRestore();
    values.mockRestore();
  }
});
