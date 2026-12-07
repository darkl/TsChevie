import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';

const P = api.MultivariateLaurentPolynomial;

function unequal(): api.HeckeAlgebra {
  const u = P.variable('u');
  const v = P.variable('v');
  return new api.HeckeAlgebra(new api.Coxeter('F', 4), [
    [u, -1],
    [u, -1],
    [v, -1],
    [v, -1],
  ]);
}

it('distinguishes the long and short two-dimensional characters over independent unsquared parameters', () => {
  const H = unequal();
  const table = api.heckeCharacterTable(H);
  const u = P.variable('u');
  const v = P.variable('v');
  const long = table.classWords.findIndex((word) => word.length === 1 && word[0] === 0);
  const short = table.classWords.findIndex((word) => word.length === 1 && word[0] === 2);
  expect(table.family).toBe('F4');
  expect(table.rowLabels).toHaveLength(25);
  expect(table.columnLabels).toHaveLength(25);
  expect(table.rowParameters[4]).toEqual({
    family: 'F4',
    kind: 'character',
    degree: 2,
    bInvariant: 4,
    index: 2,
  });
  expect(table.rowParameters[6]).toEqual({
    family: 'F4',
    kind: 'character',
    degree: 2,
    bInvariant: 4,
    index: 1,
  });
  expect(table.value(4, long).equals(u.mul(2))).toBe(true);
  expect(table.value(4, short).equals(v.sub(1))).toBe(true);
  expect(table.value(6, long).equals(u.sub(1))).toBe(true);
  expect(table.value(6, short).equals(v.mul(2))).toBe(true);
  expect(api.heckeCharacterTable(H, { rootProduct: P.variable('unneeded') }).values).toEqual(
    table.values,
  );
});

it('keeps caller root indices and parameters under paired Cartan reorderings', () => {
  const H = unequal();
  const table = api.heckeCharacterTable(H);
  for (const order of [
    [3, 2, 1, 0],
    [3, 1, 0, 2],
    [2, 0, 3, 1],
  ]) {
    const W = new api.Coxeter(order.map((i) => order.map((j) => H.group.cartan[i][j])));
    const moved = new api.HeckeAlgebra(
      W,
      order.map((i) => H.parameters[i]),
    );
    const other = api.heckeCharacterTable(moved);
    expect(other.algebra).toBe(moved);
    expect(other.classWords).toEqual(
      table.classWords.map((word) => word.map((s) => order.indexOf(s))),
    );
    expect(other.rowParameters).toEqual(table.rowParameters);
    expect(other.columnParameters).toEqual(table.columnParameters);
    expect(other.rowLabels).toEqual(table.rowLabels);
    expect(other.values).toEqual(table.values);
  }
});

it('retains ordinary group orthogonality, dimensions and distinct reflection classes', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('F', 4), 1));
  expect(table.order).toBe(1152n);
  for (const word of table.classWords) {
    expect(table.algebra.basis(word).terms[0].word.length).toBe(word.length);
  }

  expect(table.classSizes.reduce((sum, size) => sum + size, 0n)).toBe(table.order);
  const values = table.values.map((row) => row.map((value) => value.evaluate({}).toBigInt()));
  expect(values.reduce((sum, row) => sum + row[0] ** 2n, 0n)).toBe(table.order);
  for (let i = 0; i < values.length; i++) {
    for (let j = 0; j <= i; j++) {
      let inner = 0n;
      for (let k = 0; k < table.classSizes.length; k++) {
        inner += table.classSizes[k] * values[i][k] * values[j][k];
      }

      if (i === j) {
        expect(inner).toBe(table.order);
      } else {
        expect(inner).toBe(0n);
      }
    }
  }

  const generic = api.heckeCharacterTable(unequal());
  expect(
    generic.values.map((row) => row.map((p) => p.evaluate({ u: 1, v: 1 }).toBigInt())),
  ).toEqual(values);
});

it('specializes all four quadratic roots to zero after polynomial cancellation', () => {
  const W = new api.Coxeter('F', 4);
  const table = api.heckeCharacterTable(
    new api.HeckeAlgebra(W, [
      [0, 0],
      [0, 0],
      [0, 0],
      [0, 0],
    ]),
  );
  expect(table.values.map((row) => row[0].toString())).toEqual([
    '1',
    '1',
    '1',
    '1',
    '2',
    '2',
    '2',
    '2',
    '4',
    '9',
    '9',
    '9',
    '9',
    '6',
    '6',
    '12',
    '4',
    '4',
    '4',
    '4',
    '8',
    '8',
    '8',
    '8',
    '16',
  ]);
  expect(table.values.every((row) => row.slice(1).every((p) => p.isZero))).toBe(true);
});

it('obeys separate homogeneous scaling in the two ordered quadratic root pairs', () => {
  const H = unequal();
  const table = api.heckeCharacterTable(H);
  const long = P.variable('s');
  const short = P.variable('t');
  const scaled = new api.HeckeAlgebra(
    H.group,
    H.parameters.map((pair, i) => {
      let unit = long;
      if (i >= 2) {
        unit = short;
      }

      return [pair[0].mul(unit), pair[1].mul(unit)] as const;
    }),
  );
  const actual = api.heckeCharacterTable(scaled);
  for (const [j, word] of table.classWords.entries()) {
    const l = word.filter((s) => s < 2).length;
    const factor = long.pow(l).mul(short.pow(word.length - l));
    for (let i = 0; i < table.values.length; i++) {
      expect(actual.value(i, j).equals(table.value(i, j).mul(factor))).toBe(true);
    }
  }
});

it('prepares frozen metadata without evaluating traces and caches the resulting exact matrix', () => {
  const H = unequal();
  const power = vi.spyOn(P.prototype, 'pow');
  const basis = vi.spyOn(api.HeckeAlgebra.prototype, 'basis');
  try {
    const table = api.heckeCharacterTable(H);
    expect(power).not.toHaveBeenCalled();
    expect(Object.isFrozen(table)).toBe(true);
    expect(Object.isFrozen(table.rowParameters)).toBe(true);
    expect(table.rowParameters.every(Object.isFrozen)).toBe(true);
    expect(Object.isFrozen(table.columnParameters)).toBe(true);
    expect(table.columnParameters.every(Object.isFrozen)).toBe(true);
    expect(Object.isFrozen(table.classWords)).toBe(true);
    expect(table.classWords.every(Object.isFrozen)).toBe(true);

    const values = table.values;
    expect(power).toHaveBeenCalled();
    expect(basis).not.toHaveBeenCalled();
    expect(table.values).toBe(values);
    expect(values.every(Object.isFrozen)).toBe(true);
    expect(Object.isFrozen(values)).toBe(true);
    expect(table.value(0, 0)).toBe(values[0][0]);
  } finally {
    basis.mockRestore();
    power.mockRestore();
  }
});

it('validates indices and keeps unsupported Schur operations independent of cached F4 traces', () => {
  const table = api.heckeCharacterTable(unequal());
  const values = table.values;
  for (const index of [-1, 0.5, NaN, Infinity, 25]) {
    expect(() => table.value(index, 0)).toThrow(/indices/);
    expect(() => table.value(0, index)).toThrow(/indices/);
    expect(() => table.schurElement(index)).toThrow(/indices/);
  }

  expect(() => table.schurElement(0)).toThrow(/F4.*Schur|Schur.*F4/);
  expect(() => table.schurElements).toThrow(/F4.*Schur|Schur.*F4/);
  expect(table.values).toBe(values);
});
