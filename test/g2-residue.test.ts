// The negative-residue trace follows the MIT Chevie.jl src/Ucl.jl convention.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { describe, expect, it } from 'vitest';
import {
  Coxeter,
  greenTable,
  greentable,
  rootdatum,
  torus,
  unipotentClasses,
  unipotentValues,
  unipotentvalues,
} from '../src/index.js';
const G = rootdatum('G2');

describe('split G2 at q congruent to -1 modulo 3', () => {
  it('computes the full Green table of G2(5), including the negative cuspidal row', () => {
    expect(greenTable(G, 5).scalar).toEqual([
      [23436n, 186n, 66n, 21n, 11n, 6n, 1n],
      [-15624n, -124n, 6n, 11n, 1n, -4n, 1n],
      [-15624n, 126n, -4n, -9n, 1n, 6n, 1n],
      [17856n, -144n, -24n, -4n, 6n, 11n, 1n],
      [12096n, 96n, -24n, 6n, -4n, -9n, 1n],
      [10416n, -84n, 36n, -19n, -9n, -4n, 1n],
      [0n, 0n, 0n, -25n, 25n, -25n, 0n],
    ]);
  });
  it('computes every unipotent character value of G2(5) exactly', () => {
    expect(unipotentValues(G, 5).scalar).toEqual([
      [1n, 1n, 1n, 1n, 1n, 1n, 1n],
      [15625n, 0n, 0n, 0n, 0n, 0n, 0n],
      [1085n, -40n, 5n, 0n, 10n, -10n, 0n],
      [1085n, 85n, 0n, -10n, 10n, -5n, 0n],
      [930n, 55n, 15n, 0n, 5n, -5n, 0n],
      [1890n, 15n, 15n, 15n, -10n, 15n, 0n],
      [1240n, -10n, -10n, 15n, -10n, 15n, 0n],
      [280n, 30n, -10n, 0n, 5n, -5n, 0n],
      [960n, -40n, 0n, -10n, 10n, -5n, 0n],
      [960n, -40n, 0n, -10n, 10n, -5n, 0n],
    ]);
  });
  it('exposes the symbolic residue branch with exact coefficients', () => {
    const negative = unipotentValues(G, { qMod3: 2 }),
      positive = unipotentValues(G);
    expect(negative.qMod3).toBe(2);
    expect(positive.qMod3).toBe(1);
    expect(negative.scalar[2][3].toJSON()).toEqual({ coefficients: ['5/3', '-1/3'], valuation: 1 });
    expect(negative.scalar[2][0].toJSON()).toEqual(positive.scalar[2][0].toJSON());
    expect(negative.specialize(5).scalar).toEqual(unipotentValues(G, 5).scalar);
    expect(greenTable(G, { qMod3: 2 }).specialize(11).scalar[6]).toEqual([
      0n,
      0n,
      0n,
      -121n,
      121n,
      -121n,
      0n,
    ]);
    expect(() => negative.specialize(7)).toThrow(/residue branch/);
    expect(() => positive.specialize(5)).toThrow(/residue branch/);
    expect(positive.scalar[2][3].toJSON()).toEqual({ coefficients: ['5/3', '1/3'], valuation: 1 });
  });
  it('selects the residue from the full field size for odd and even Frobenius powers', () => {
    const uc = unipotentClasses(G, 5);
    for (let exponent = 1; exponent <= 4; exponent++) {
      const field = 5n ** BigInt(exponent),
        table = greenTable(uc, field);
      expect(table.qMod3).toBe(exponent % 2 ? 2 : 1);
      expect(table.scalar[6][3]).toBe((exponent % 2 ? -1n : 1n) * field ** 2n);
      expect(table.characteristic).toBe(5);
      expect(table.frobeniusPower).toBe(exponent);
      expect(
        unipotentValues(uc, field)
          .scalar.flat()
          .every((x) => typeof x === 'bigint'),
      ).toBe(true);
    }
  });
  it.each([5, 11, 17, 23, 125, 1331])(
    'retains all seven rational class labels and class sizes at q=%d',
    (field) => {
      const table = unipotentValues(G, field),
        Q = BigInt(field);
      expect(table.classes).toEqual([
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
        [3, 1],
        [3, 2],
        [4, 0],
      ]);
      expect(table.columnNames).toEqual([
        '1',
        'A1',
        '~A1',
        'G2(a1)',
        'G2(a1)_(21)',
        'G2(a1)_(3)',
        'G2',
      ]);
      expect(table.cardClass).toEqual(greenTable(G, field).cardClass);
      expect(table.cardClass.reduce((s, x) => s + x, 0n)).toBe(Q ** 12n);
      expect(table.scalar[0]).toEqual(Array<bigint>(7).fill(1n));
      expect(table.scalar[1]).toEqual([Q ** 6n, 0n, 0n, 0n, 0n, 0n, 0n]);
    },
  );
  it('keeps exact values for a large odd extension and the public compatibility entry points', () => {
    const Q = 5n ** 21n;
    const table = unipotentValues(G.product(torus(2)), Q);
    expect(table.cardClass.reduce((s, x) => s + x, 0n)).toBe(Q ** 12n);
    expect(table.scalar[1][0]).toBe(Q ** 6n);
    expect(table.qMod3).toBe(2);
    expect(table.frobeniusPower).toBe(21);
    const W = new Coxeter('G', 2);
    expect(greentable(W, { qMod3: 2 }).specialize(5).scalar).toEqual(greenTable(G, 5).scalar);
    expect(unipotentvalues(W, 5).scalar).toEqual(unipotentValues(G, 5).scalar);
  });
  it('validates symbolic branches and the rational table characteristic boundary', () => {
    for (const qMod3 of [0, 3, 1.5]) {
      expect(() => greenTable(G, { qMod3 } as never)).toThrow(/qMod3/);
    }
    expect(() => greenTable(rootdatum('gl', 2), { qMod3: 2 })).toThrow(/only.*G2/);
    expect(greenTable(rootdatum('gl', 2), 3).qMod3).toBeUndefined();
    expect(() => greenTable(G, { qMod3: 2 }).specialize(2)).toThrow(/unipotentClasses.*2/);
    for (const field of [3, 9]) {
      expect(() => greenTable(G, field)).toThrow(/cyclotomicGreenTable/);
    }
    expect(() => unipotentValues(unipotentClasses(G, 5), 11)).toThrow(/characteristic/);
  });
});
