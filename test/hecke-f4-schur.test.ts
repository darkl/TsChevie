import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as F4Values from '../src/hecke/characters/f4/F4CharacterValues.js';
import * as F4Schurs from '../src/hecke/characters/f4/F4SchurElements.js';
import type { HeckeAlgebra, HeckeParameterPair } from '../src/hecke/index.js';

const P = api.MultivariateLaurentPolynomial;

function unequal(): HeckeAlgebra {
  const u = P.variable('u');
  const v = P.variable('v');
  return new api.HeckeAlgebra(new api.Coxeter('F', 4), [
    [u, -1],
    [u, -1],
    [v, -1],
    [v, -1],
  ]);
}

it('checks all four linear Schurs against independent weighted Weyl enumeration', () => {
  const H = unequal();
  const words = api.allwords(H.group);
  const u = P.variable('u');
  const v = P.variable('v');
  const weights = new Map<string, { long: number; short: number; count: number }>();
  for (const word of words) {
    const long = word.filter((s) => s < 2).length;
    const short = word.length - long;
    const key = long + ',' + short;
    const entry = weights.get(key) ?? { long, short, count: 0 };
    entry.count++;
    weights.set(key, entry);
  }

  const table = api.heckeCharacterTable(H);
  for (const [row, [a, b]] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ].entries()) {
    let expected = P.of(0);
    for (const weight of weights.values()) {
      expected = expected.add(
        u
          .pow(a * weight.long)
          .mul(v.pow(b * weight.short))
          .mul(weight.count),
      );
    }
    expect(table.schurElement(row).equals(expected)).toBe(true);
  }
});

it('specializes every labeled Schur to group order divided by dimension', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('F', 4), 1));
  expect(table.schurElements).toHaveLength(25);
  for (const [row, schur] of table.schurElements.entries()) {
    const dimension = table.value(row, 0).evaluate({}).toBigInt();
    expect(schur.evaluate({}).equals(new api.Rational(1152, dimension))).toBe(true);
  }
});

it('matches the independent Geck-Hetz degree-two long/short normalization', () => {
  // Example 3.1: https://doi.org/10.1007/s13366-024-00738-x.
  // Exact Schurs P_W / D_phi at long parameter 2 and short parameter 4.
  const table = api.heckeCharacterTable(
    new api.HeckeAlgebra(new api.Coxeter('F', 4), [
      [2, -1],
      [2, -1],
      [4, -1],
      [4, -1],
    ]),
  );
  const long = table.classWords.findIndex((word) => word.length === 1 && word[0] === 0);
  const short = table.classWords.findIndex((word) => word.length === 1 && word[0] === 2);
  for (const [index, schur, traces] of [
    [2, '1821771/4', ['4', '3']],
    [1, '383107725/2', ['1', '8']],
  ] as const) {
    const row = table.rowParameters.findIndex(
      (p) =>
        p.family === 'F4' &&
        p.kind === 'character' &&
        p.degree === 2 &&
        p.bInvariant === 4 &&
        p.index === index,
    );
    expect(row).toBeGreaterThanOrEqual(0);
    expect(table.schurElement(row).evaluate({}).toString()).toBe(schur);
    expect(
      [table.value(row, long), table.value(row, short)].map((value) =>
        value.evaluate({}).toString(),
      ),
    ).toEqual(traces);
  }
});

it('retains independent common-root scaling and ignores the G2-only splitting hint', () => {
  const H = unequal();
  const factors = [P.variable('s'), P.variable('s'), P.variable('t'), P.variable('t')];
  const scaled = new api.HeckeAlgebra(
    H.group,
    H.parameters.map((roots, i) => [roots[0].mul(factors[i]), roots[1].mul(factors[i])] as const),
  );
  expect(api.schurElements(scaled)).toEqual(api.schurElements(H));
  expect(api.schurElements(H, { rootProduct: P.variable('ignored') })).toEqual(
    api.schurElements(H),
  );
});

it('preserves long/short labels and ordered parameters in reordered paired root frames', () => {
  const H = unequal();
  const expected = api.heckeCharacterTable(H);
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
    const table = api.heckeCharacterTable(moved);
    expect(table.algebra).toBe(moved);
    expect(table.rowLabels).toEqual(expected.rowLabels);
    expect(table.rowParameters).toEqual(expected.rowParameters);
    expect(table.schurElements).toEqual(expected.schurElements);
  }
});

it('caches selected rows and the frozen vector independently of character evaluation', () => {
  const values = vi.spyOn(F4Values, 'f4CharacterValues');
  const compute = vi.spyOn(F4Schurs, 'f4SchurElement');
  const vector = vi.spyOn(api.HeckeCharacterTable.prototype, 'schurElements', 'get');
  try {
    const table = api.heckeCharacterTable(unequal());
    expect(values).not.toHaveBeenCalled();
    const first = table.schurElement(16);
    expect(vector).not.toHaveBeenCalled();
    expect(values).not.toHaveBeenCalled();
    expect(compute).toHaveBeenCalledTimes(1);
    expect(table.schurElement(16)).toBe(first);
    expect(compute).toHaveBeenCalledTimes(1);
    expect(table.schurElements[16]).toBe(first);
    expect(Object.isFrozen(table.schurElements)).toBe(true);
    expect(table.schurElements).toBe(table.schurElements);
    expect(values).not.toHaveBeenCalled();
    expect(compute).toHaveBeenCalledTimes(25);
  } finally {
    values.mockRestore();
    compute.mockRestore();
    vector.mockRestore();
  }
});

it('rejects zero/nonmonomial Schur roots while preserving the polynomial character matrix', () => {
  const q = P.variable('q');
  const invalid: readonly HeckeParameterPair[] = [
    [0, -1],
    [q, 0],
    [q.add(1), -1],
    [1, q.add(1)],
  ];
  for (const pair of invalid) {
    const valid = [q, -1] as const;
    for (const parameters of [
      [pair, pair, valid, valid],
      [valid, valid, pair, pair],
    ]) {
      const table = api.heckeCharacterTable(
        new api.HeckeAlgebra(new api.Coxeter('F', 4), parameters),
      );
      const values = table.values;
      expect(() => table.schurElement(0)).toThrow(/Laurent-monomial/);
      expect(() => table.schurElements).toThrow(/Laurent-monomial/);
      expect(table.values).toBe(values);
    }
  }
});

it('keeps exact zero Schurs cached at a nonsemisimple specialization', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('F', 4), -1));
  const zero = table.schurElement(0);
  expect(zero.isZero).toBe(true);
  expect(table.schurElement(0)).toBe(zero);
  expect(table.schurElements[0]).toBe(zero);
  expect(table.schurElements.some((s) => !s.isZero)).toBe(true);
});
