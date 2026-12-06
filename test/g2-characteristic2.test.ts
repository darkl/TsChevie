// G2 data and Frobenius conventions follow MIT Chevie.jl src/Ucl.jl,
// src/tbl/weylg2.jl (Meinolf Geck and Jean Michel), and src/Families.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { describe, expect, it } from 'vitest';
import {
  Coxeter,
  cyclotomicGreenTable,
  cyclotomicUnipotentValues,
  greenTable,
  greentable,
  rootdatum,
  torus,
  unipotentClasses,
  unipotentValues,
  unipotentvalues,
} from '../src/index.js';
const G = rootdatum('G2');

describe('split G2 Green and unipotent values in characteristic 2', () => {
  it('retains five geometric classes and expands the regular C2 component group', () => {
    const uc = unipotentClasses(G, 2),
      t = greenTable(uc);
    expect(uc).toBe(unipotentClasses(G, 2));
    expect(uc.classes.map((c) => [c.name, c.dimension, c.dimBu, c.componentGroupOrder])).toEqual([
      ['1', 0, 6, 1],
      ['A1', 6, 3, 1],
      ['~A1', 8, 2, 1],
      ['G2(a1)', 10, 1, 6],
      ['G2', 12, 0, 2],
    ]);
    expect(t.classes).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 1],
      [3, 2],
      [4, 0],
      [4, 1],
    ]);
    expect(t.columnNames).toEqual([
      '1',
      'A1',
      '~A1',
      'G2(a1)',
      'G2(a1)_(21)',
      'G2(a1)_(3)',
      'G2',
      'G2_(2)',
    ]);
    expect(t.rowNames).toEqual([
      'A0',
      '~A1',
      'A1',
      'G2',
      'A2',
      'A1+~A1',
      'cuspidal',
      'cuspidal[G2]',
    ]);
    expect(t.rowPartitions).toEqual([]);
    expect(t.columnPartitions).toEqual([]);
    for (const x of [
      uc,
      uc.classes,
      uc.classes[4],
      t,
      t.scalar,
      t.scalar[7],
      t.classes[7],
      t.cardClass,
    ]) {
      expect(Object.isFrozen(x)).toBe(true);
    }
  });

  it('matches the full Green table at q=2 with the negative subregular trace', () => {
    expect(greenTable(G, 2).scalar).toEqual([
      [189n, 21n, 15n, 9n, 5n, 3n, 1n, 1n],
      [-63n, -7n, 3n, 5n, 1n, -1n, 1n, 1n],
      [-63n, 9n, -1n, -3n, 1n, 3n, 1n, 1n],
      [63n, -9n, -3n, -1n, 3n, 5n, 1n, 1n],
      [27n, 3n, -3n, 3n, -1n, -3n, 1n, 1n],
      [21n, -3n, 3n, -7n, -3n, -1n, 1n, 1n],
      [0n, 0n, 0n, -4n, 4n, -4n, 0n, 0n],
      [0n, 0n, 0n, 0n, 0n, 0n, 2n, -2n],
    ]);
  });

  it('matches all ten unipotent rows at q=2', () => {
    expect(unipotentValues(G, 2).scalar).toEqual([
      [1n, 1n, 1n, 1n, 1n, 1n, 1n, 1n],
      [64n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
      [14n, -2n, 2n, 2n, 2n, -2n, 0n, 0n],
      [14n, 6n, 0n, -2n, 2n, 0n, 0n, 0n],
      [21n, 5n, 3n, 1n, 1n, -1n, 1n, -1n],
      [27n, 3n, 3n, 3n, -1n, 3n, -1n, 1n],
      [7n, -1n, -1n, 3n, -1n, 3n, 1n, -1n],
      [1n, 1n, -1n, 1n, 1n, -1n, -1n, 1n],
      [6n, -2n, 0n, -2n, 2n, 0n, 0n, 0n],
      [6n, -2n, 0n, -2n, 2n, 0n, 0n, 0n],
    ]);
  });

  it('matches all ten unipotent rows at q=4', () => {
    const t = unipotentValues(G, 4);
    expect(t.scalar).toEqual([
      [1n, 1n, 1n, 1n, 1n, 1n, 1n, 1n],
      [4096n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
      [364n, -20n, 4n, 12n, -4n, 4n, 0n, 0n],
      [364n, 44n, 0n, 4n, -4n, 8n, 0n, 0n],
      [350n, 30n, 10n, 6n, -2n, 2n, 2n, -2n],
      [650n, 10n, 10n, -6n, 10n, -6n, -2n, 2n],
      [378n, -6n, -6n, -6n, 10n, -6n, 2n, -2n],
      [78n, 14n, -6n, 6n, -2n, 2n, -2n, 2n],
      [300n, -20n, 0n, 4n, -4n, 8n, 0n, 0n],
      [300n, -20n, 0n, 4n, -4n, 8n, 0n, 0n],
    ]);
    expect(t.rowNames).toEqual(unipotentValues(G).rowNames);
  });

  it('records both symbolic residue branches without changing the regular C2 row', () => {
    const uc = unipotentClasses(G, 2),
      g = greenTable(uc),
      u = unipotentValues(uc);
    const negative = greenTable(uc, { qMod3: 2 });
    expect(g.qMod3).toBe(1);
    expect(negative.qMod3).toBe(2);
    expect(negative.scalar[6][3].toJSON()).toEqual({ coefficients: ['-1'], valuation: 2 });
    expect(negative.scalar[7]).toEqual(g.scalar[7]);
    expect(g.scalar[7][6].toJSON()).toEqual({ coefficients: ['1'], valuation: 1 });
    expect(g.scalar[7][7].toJSON()).toEqual({ coefficients: ['-1'], valuation: 1 });
    expect(u.scalar[4][6].toJSON()).toEqual({ coefficients: ['1/2'], valuation: 1 });
    expect(u.scalar[4][7].toJSON()).toEqual({ coefficients: ['-1/2'], valuation: 1 });
    expect(unipotentValues(uc, { qMod3: 2 }).scalar[2][3].toJSON()).toEqual({
      coefficients: ['5/3', '-1/3'],
      valuation: 1,
    });
  });

  it.each([1, 2, 3, 4, 5, 6, 40, 41])(
    'selects and specializes the exact branch at q=2^%s',
    (exponent) => {
      const uc = unipotentClasses(G, 2),
        Q = 2n ** BigInt(exponent),
        qMod3 = exponent % 2 ? 2 : 1;
      const g = greenTable(G, Q),
        u = unipotentValues(G, Q);
      expect(g).toEqual(greenTable(uc, { qMod3 }).specialize(Q));
      expect(u).toEqual(unipotentValues(uc, { qMod3 }).specialize(Q));
      expect(g.uc).toBe(uc);
      expect(g.characteristic).toBe(2);
      expect(g.fieldSize).toBe(Q);
      expect(g.frobeniusPower).toBe(exponent);
      expect(g.qMod3).toBe(qMod3);
      expect(g.scalar[6][3]).toBe((qMod3 === 1 ? 1n : -1n) * Q ** 2n);
      expect(g.scalar[7].slice(6)).toEqual([Q, -Q]);
      expect(u.scalar[1][0]).toBe(Q ** 6n);
      expect(u.scalar.every((r) => r.every((x) => typeof x === 'bigint'))).toBe(true);
      const order = Q ** 6n * (Q ** 6n - 1n) * (Q ** 2n - 1n);
      expect(g.cardClass).toEqual([
        1n,
        Q ** 6n - 1n,
        Q ** 2n * (Q ** 6n - 1n),
        order / (6n * Q ** 4n),
        order / (2n * Q ** 4n),
        order / (3n * Q ** 4n),
        order / (2n * Q ** 2n),
        order / (2n * Q ** 2n),
      ]);
      expect(u.cardClass).toEqual(g.cardClass);
      expect(g.cardClass.reduce((s, x) => s + x, 0n)).toBe(Q ** 12n);
    },
  );

  it('retains facade, central-torus, and cyclotomic-lift compatibility', () => {
    const W = new Coxeter('G', 2),
      uc = unipotentClasses(W, 2);
    expect(greentable(W, 2)).toEqual(greenTable(W.datum, 2));
    expect(unipotentvalues(uc, 4).scalar).toEqual(unipotentValues(G, 4).scalar);
    const t = unipotentValues(G.product(torus(2)), 8);
    expect(t.uc.group.rank).toBe(4);
    expect(t.scalar).toEqual(unipotentValues(G, 8).scalar);
    expect(cyclotomicGreenTable(G, 2).scalar.map((r) => r.map((x) => x.toBigInt()))).toEqual(
      greenTable(G, 2).scalar,
    );
    expect(
      cyclotomicUnipotentValues(uc)
        .specialize(4)
        .scalar.map((r) => r.map((x) => x.toBigInt())),
    ).toEqual(unipotentValues(G, 4).scalar);
    expect(greenTable(rootdatum('gl', 2), 2).uc.characteristic).toBe(0);
    expect(greenTable(G, 5).uc.characteristic).toBe(0);
  });

  it('validates characteristic-specific classes and selected residue branches', () => {
    const uc = unipotentClasses(G, 2);
    for (const table of [greenTable, unipotentValues]) {
      expect(() => table(uc, 3)).toThrow(/characteristic/);
      expect(() => table(uc, { qMod3: 1 }).specialize(2)).toThrow(/residue branch/);
      expect(() => table(uc, { qMod3: 2 }).specialize(4)).toThrow(/residue branch/);
      expect(() => table(G).specialize(4)).toThrow(/unipotentClasses.*2/);
      expect(() => table(unipotentClasses(G, 5), 2)).toThrow(/characteristic/);
      expect(() => table(G, 12)).toThrow(/prime power/);
    }
  });
});
