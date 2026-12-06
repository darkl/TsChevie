// G2 expectations follow MIT Chevie.jl src/Ucl.jl and src/tbl/weylg2.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { describe, expect, it } from 'vitest';
import {
  Coxeter,
  Cyclotomic3,
  cyclotomicGreenTable,
  CyclotomicLaurentPolynomial,
  cyclotomicUnipotentValues,
  greenTable,
  q,
  rootdatum,
  torus,
  unipotentClasses,
  unipotentValues,
  zeta3,
} from '../src/index.js';

const G = rootdatum('G2');
const exact = (rows: readonly (readonly (number | readonly [number, number])[])[]) =>
  rows.map((row) =>
    row.map((x) => (typeof x === 'number' ? new Cyclotomic3(x) : new Cyclotomic3(...x))),
  );

describe('split G2 Green and unipotent tables in characteristic 3', () => {
  it('expands six geometric classes into the nine rational classes in source order', () => {
    const uc = unipotentClasses(G, 3);
    expect(uc).toBe(unipotentClasses(G, 3));
    expect(uc.classes.map((c) => [c.name, c.dimension, c.dimBu, c.componentGroupOrder])).toEqual([
      ['1', 0, 6, 1],
      ['A1', 6, 3, 1],
      ['~A1', 8, 2, 1],
      ['G2(a1)', 10, 1, 2],
      ['G2', 12, 0, 3],
      ['(~A1)_3', 6, 3, 1],
    ]);
    const t = cyclotomicGreenTable(uc);
    expect(t.classes).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 1],
      [4, 0],
      [4, 1],
      [4, 2],
      [5, 0],
    ]);
    expect(t.columnNames).toEqual([
      '1',
      'A1',
      '~A1',
      'G2(a1)',
      'G2(a1)_(2)',
      'G2',
      'G2_(zeta3)',
      'G2_(zeta3^2)',
      '(~A1)_3',
    ]);
    expect(t.rowNames).toEqual([
      'A0',
      '~A1',
      'A1',
      'G2',
      'A2',
      'A1+~A1',
      'cuspidal',
      'cuspidal[zeta3]',
      'cuspidal[zeta3^2]',
    ]);
    expect(t.rowPartitions).toEqual([]);
    expect(t.columnPartitions).toEqual([]);
    expect(t.qMod3).toBeUndefined();
    for (const x of [
      uc,
      uc.classes,
      uc.classes[4],
      t,
      t.classes,
      t.classes[6],
      t.scalar,
      t.scalar[7],
      t.cardClass,
    ]) {
      expect(Object.isFrozen(x)).toBe(true);
    }
  });

  it('matches the complete Green table at q=3', () => {
    expect(cyclotomicGreenTable(G, 3).scalar).toEqual(
      exact([
        [1456, 52, 25, 7, 7, 1, 1, 1, 52],
        [-728, -26, 1, 1, 1, 1, 1, 1, 28],
        [-728, 28, 1, 1, 1, 1, 1, 1, -26],
        [832, -32, -5, 4, 4, 1, 1, 1, -32],
        [448, 16, -11, -2, -2, 1, 1, 1, 16],
        [364, -14, 13, -5, -5, 1, 1, 1, -14],
        [0, 0, 0, 9, -9, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 3, [0, 3], [-3, -3], 0],
        [0, 0, 0, 0, 0, 3, [-3, -3], [0, 3], 0],
      ]),
    );
  });

  it('matches all ten unipotent character rows at q=3', () => {
    const t = cyclotomicUnipotentValues(G, 3);
    expect(t.scalar).toEqual(
      exact([
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [729, 0, 0, 0, 0, 0, 0, 0, 0],
        [91, -8, 1, 4, -2, -2, 1, 1, 19],
        [91, 19, 1, 4, -2, -2, 1, 1, -8],
        [104, 14, 5, 2, -1, 2, -1, -1, 14],
        [168, 6, 6, -3, 6, 0, 0, 0, 6],
        [78, -3, -3, -3, 6, 0, 0, 0, -3],
        [14, 5, -4, 2, -1, 2, -1, -1, 5],
        [64, -8, 1, 4, -2, 1, [-2, -3], [1, 3], -8],
        [64, -8, 1, 4, -2, 1, [1, 3], [-2, -3], -8],
      ]),
    );
    expect(t.rowNames).toEqual(unipotentValues(G).rowNames);
    expect(t.scalar[8][6].toJSON()).toEqual({ a: '-2', b: '-3' });
    expect(() => t.scalar[8][6].toBigInt()).toThrow(/rational/);
  });

  it('retains exact symbolic coefficients and conjugate cuspidal values', () => {
    const uc = unipotentClasses(G, 3);
    const g = cyclotomicGreenTable(uc),
      u = cyclotomicUnipotentValues(uc);
    expect(g.scalar[7][6].equals(CyclotomicLaurentPolynomial.of(q).mul(zeta3))).toBe(true);
    expect(u.scalar[8][6].toJSON()).toEqual({
      coefficients: [{ a: '-2/3', b: '-1' }],
      valuation: 1,
    });
    expect(u.scalar[8].map((p) => p.conjugate())).toEqual(u.scalar[9]);
    expect(g.scalar[7].map((p) => p.conjugate())).toEqual(g.scalar[8]);
    expect(g.scalar[0][0].evaluate(3).toBigInt()).toBe(1456n);
  });

  it.each([3n, 9n, 27n, 81n, 243n, 729n, 3n ** 30n])(
    'specializes exactly and partitions q^12 elements at q=%s',
    (Q) => {
      const uc = unipotentClasses(G, 3);
      const g = cyclotomicGreenTable(uc).specialize(Q),
        u = cyclotomicUnipotentValues(uc).specialize(Q);
      expect(g).toEqual(cyclotomicGreenTable(G, Q));
      expect(u).toEqual(cyclotomicUnipotentValues(G, Q));
      const order = Q ** 6n * (Q ** 6n - 1n) * (Q ** 2n - 1n);
      expect(g.cardClass).toEqual([
        1n,
        Q ** 6n - 1n,
        order / Q ** 6n,
        order / (2n * Q ** 4n),
        order / (2n * Q ** 4n),
        order / (3n * Q ** 2n),
        order / (3n * Q ** 2n),
        order / (3n * Q ** 2n),
        Q ** 6n - 1n,
      ]);
      expect(g.cardClass.reduce((s, x) => s + x, 0n)).toBe(Q ** 12n);
      expect(u.cardClass).toEqual(g.cardClass);
      expect(g.fieldSize).toBe(Q);
      expect(g.characteristic).toBe(3);
      expect(g.frobeniusPower).toBe(
        Q === 3n ** 30n ? 30 : [3n, 9n, 27n, 81n, 243n, 729n].indexOf(Q) + 1,
      );
      expect(u.scalar[1][0].toBigInt()).toBe(Q ** 6n);
      expect(g.scalar[7][6].equals(zeta3.mul(Q))).toBe(true);
    },
  );

  it('accepts the Coxeter facade and retains split central tori', () => {
    expect(cyclotomicGreenTable(new Coxeter('G', 2), 9).scalar).toEqual(
      cyclotomicGreenTable(G, 9).scalar,
    );
    const uc = unipotentClasses(new Coxeter('G', 2), 3);
    expect(cyclotomicUnipotentValues(uc, 9).scalar).toEqual(cyclotomicUnipotentValues(G, 9).scalar);
    const t = cyclotomicUnipotentValues(G.product(torus(2)), 27);
    expect(t.uc.group.rank).toBe(4);
    expect(t.scalar).toEqual(cyclotomicUnipotentValues(G, 27).scalar);
  });

  it('preserves the bigint and rational table contracts', () => {
    const uc = unipotentClasses(G, 3);
    for (const table of [greenTable, unipotentValues]) {
      expect(() => table(uc)).toThrow(/cyclotomicGreenTable.*cyclotomicUnipotentValues/);
      expect(() => table(G, 3)).toThrow(/cyclotomicGreenTable.*cyclotomicUnipotentValues/);
    }
    for (const [rational, cyclotomic] of [
      [greenTable, cyclotomicGreenTable],
      [unipotentValues, cyclotomicUnipotentValues],
    ] as const) {
      for (const [group, Q] of [
        [rootdatum('gl', 2), 3],
        [G, 5],
        [G, 7],
      ] as const) {
        expect(cyclotomic(group, Q).scalar.map((r) => r.map((x) => x.toBigInt()))).toEqual(
          rational(group, Q).scalar,
        );
        expect(cyclotomic(group).scalar).toEqual(
          rational(group).scalar.map((r) => r.map(CyclotomicLaurentPolynomial.of)),
        );
      }
    }
  });

  it('rejects conflicting fields and residue branches without changing symbolic tables', () => {
    const uc = unipotentClasses(G, 3),
      table = cyclotomicGreenTable(uc);
    for (const call of [cyclotomicGreenTable, cyclotomicUnipotentValues]) {
      expect(() => call(uc, 5)).toThrow(/characteristic/);
      expect(() => call(G, 6)).toThrow(/prime power/);
      expect(() => call(uc, { qMod3: 1 })).toThrow(/residue branches/);
      expect(() => call(uc, { qMod3: 2 })).toThrow(/residue branches/);
      expect(() => call(uc, 2)).toThrow(/characteristic/);
    }
    expect(() => table.specialize(7)).toThrow(/characteristic/);
    expect(() => cyclotomicGreenTable(G, { qMod3: 2 }).specialize(7)).toThrow(/residue branch/);
    expect(
      cyclotomicGreenTable(G, { qMod3: 2 })
        .specialize(5)
        .scalar.map((r) => r.map((x) => x.toBigInt())),
    ).toEqual(greenTable(G, 5).scalar);
    expect(() => cyclotomicGreenTable(rootdatum('gl', 2), { qMod3: 1 })).toThrow(
      /residue branches/,
    );
    expect(() => cyclotomicGreenTable(G, { qMod3: 0 } as never)).toThrow(/qMod3/);
    expect(table.scalar[7][6].equals(CyclotomicLaurentPolynomial.of(q).mul(zeta3))).toBe(true);
  });
});
