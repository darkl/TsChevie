import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as hecke from '../src/hecke/index.js';
import * as E6Values from '../src/hecke/characters/e6/E6CharacterValues.js';
import * as E6Schurs from '../src/hecke/characters/e6/E6SchurElements.js';

const P = api.MultivariateLaurentPolynomial;

it('keeps character evaluation and Schur caches independent of metadata construction', () => {
  const characters = vi.spyOn(E6Values, 'e6CharacterValues');
  const schurs = vi.spyOn(E6Schurs, 'e6SchurElement');
  try {
    const table = hecke.heckeCharacterTable(new hecke.HeckeAlgebra(new api.Coxeter('E', 6)));
    expect(characters).not.toHaveBeenCalled();
    expect(schurs).not.toHaveBeenCalled();
    table.schurElement(0);
    expect(schurs).toHaveBeenCalledTimes(1);
    expect(characters).not.toHaveBeenCalled();
    table.value(0, 0);
    expect(characters).toHaveBeenCalledTimes(1);
    table.schurElements;
    expect(schurs).toHaveBeenCalledTimes(25);
    table.values;
    table.schurElement(0);
    expect(characters).toHaveBeenCalledTimes(1);
    expect(schurs).toHaveBeenCalledTimes(25);
  } finally {
    characters.mockRestore();
    schurs.mockRestore();
  }
});

/** All six generators have the same ordered pair in the Bourbaki frame. */
function algebra(a: api.MultivariateInput, b: api.MultivariateInput): api.HeckeAlgebra {
  return new api.HeckeAlgebra(
    new api.Coxeter('E', 6),
    Array.from({ length: 6 }, () => [a, b] as const),
  );
}

it('exposes 25 E6 rows and native class words through both public facades', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('E', 6)));
  expect(table).toBeInstanceOf(hecke.HeckeCharacterTable);
  expect(table.family).toBe('E6');
  expect(table.order).toBe(51840n);
  expect(table.rowLabels).toHaveLength(25);
  expect(table.columnLabels).toHaveLength(25);
  expect(table.classWords[0]).toEqual([]);
  expect(table.columnLabels[15]).toBe('A_1');
  expect(table.classWords[15]).toEqual([0]);
  expect(table.rowParameters[3]).toEqual({
    family: 'E6',
    kind: 'character',
    degree: 6,
    bInvariant: 1,
  });
  expect(table.columnParameters[14]).toEqual({
    family: 'E6',
    kind: 'class',
    name: 'E_6',
    order: 12,
  });
  expect(table.classSizes.reduce((a, b) => a + b, 0n)).toBe(table.order);
});

it('gives the linear rows and the reflection eigenvalue multiplicities exactly', () => {
  const a = P.variable('a');
  const b = P.variable('b');
  const table = hecke.heckeCharacterTable(algebra(a, b));
  const group = hecke.heckeCharacterTable(algebra(1, -1));
  for (const [j, word] of table.classWords.entries()) {
    expect(table.value(0, j).equals(a.pow(word.length))).toBe(true);
    expect(table.value(1, j).equals(b.pow(word.length))).toBe(true);
  }
  for (let i = 0; i < 25; i++) {
    const d = group.value(i, 0).evaluate({}).toBigInt();
    const t = group.value(i, 15).evaluate({}).toBigInt();
    expect(table.value(i, 15).equals(a.mul((d + t) / 2n).add(b.mul((d - t) / 2n)))).toBe(true);
  }
});

it('has orthonormal Weyl rows and Schurs equal to order divided by degree at (1,-1)', () => {
  const table = hecke.heckeCharacterTable(algebra(1, -1));
  const values = table.values.map((row) => row.map((p) => p.evaluate({}).toBigInt()));
  for (let i = 0; i < 25; i++) {
    expect(table.schurElement(i).evaluate({}).equals(new api.Rational(51840, values[i][0]))).toBe(
      true,
    );
    for (let j = 0; j < 25; j++) {
      const inner = table.classSizes.reduce(
        (sum, size, k) => sum + size * values[i][k] * values[j][k],
        0n,
      );
      expect(inner).toBe(i === j ? table.order : 0n);
    }
  }
});

it('specializes polynomial traces at zero and repeated roots and validates indices', () => {
  for (const [a, b] of [
    [0, -1],
    [1, 0],
    [0, 0],
    [1, 1],
  ] as const) {
    const table = hecke.heckeCharacterTable(algebra(a, b));
    expect(table.values).toHaveLength(25);
    expect(table.values.every((row) => row.length === 25)).toBe(true);
    expect(() => table.schurElement(-1)).toThrow(RangeError);
    expect(() => table.value(25, 0)).toThrow(RangeError);
    if (a === 0 || b === 0) {
      expect(() => table.schurElements).toThrow(/nonzero Laurent-monomial/);
    }
  }
});

it('transports native class words to paired Cartan generator reorderings', () => {
  const W = new api.Coxeter('E', 6);
  const indices = [3, 0, 5, 1, 4, 2];
  const permuted = new api.Coxeter(
    W.cartan.map((_, i) => indices.map((j) => W.cartan[indices[i]][j])),
  );
  const plain = hecke.heckeCharacterTable(new api.HeckeAlgebra(W));
  const actual = hecke.heckeCharacterTable(new api.HeckeAlgebra(permuted));
  const frame = permuted.cartantype[0][1];
  expect(actual.classWords).toEqual(plain.classWords.map((word) => word.map((s) => frame[s])));
  expect(actual.values).toEqual(plain.values);
  expect(actual.centralizers).toEqual(plain.centralizers);
});

it('constructs metadata without enumeration and freezes the cached matrices', () => {
  const W = new api.Coxeter('E', 6);
  const enumeration = vi.spyOn(api, 'allwords').mockImplementation(() => {
    throw new Error('enumeration');
  });
  try {
    const table = hecke.heckeCharacterTable(new api.HeckeAlgebra(W));
    expect(Object.isFrozen(table.rowParameters)).toBe(true);
    expect(Object.isFrozen(table.classWords[0])).toBe(true);
    expect(table.values).toBe(table.values);
    expect(Object.isFrozen(table.values[0])).toBe(true);
    expect(table.schurElement(3)).toBe(table.schurElements[3]);
    expect(Object.isFrozen(table.schurElements)).toBe(true);
  } finally {
    enumeration.mockRestore();
  }
});
