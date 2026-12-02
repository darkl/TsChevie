// G2 regression formulas follow the MIT Chevie.jl src/Ucl.jl tables.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { describe, expect, it } from 'vitest';
import {
  rootdatum,
  torus,
  greenTable,
  unipotentValues,
  unipotentClasses,
  q,
} from '../src/index.js';

const G = rootdatum('G2');
const at = (
  rows: readonly (readonly { evaluate(q: number): { toBigInt(): bigint } }[])[],
  field: number,
) => rows.map((row) => row.map((p) => p.evaluate(field).toBigInt()));
const a = q.sub(1),
  b = q.add(1),
  c = q.pow(2).add(q).add(1),
  d = q.pow(2).sub(q).add(1);

describe('split G2 Green and unipotent values in good characteristic', () => {
  it('expands the S3 component group into seven rational classes', () => {
    const uc = unipotentClasses(G);
    expect(uc.classes.map((x) => [x.name, x.dimension, x.dimBu, x.componentGroupOrder])).toEqual([
      ['1', 0, 6, 1],
      ['A1', 6, 3, 1],
      ['~A1', 8, 2, 1],
      ['G2(a1)', 10, 1, 6],
      ['G2', 12, 0, 1],
    ]);
    const t = greenTable(uc);
    expect(t.classes).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 1],
      [3, 2],
      [4, 0],
    ]);
    expect(t.columnNames).toEqual(['1', 'A1', '~A1', 'G2(a1)', 'G2(a1)_(21)', 'G2(a1)_(3)', 'G2']);
    expect(t.rowNames).toEqual(['A0', '~A1', 'A1', 'G2', 'A2', 'A1+~A1', 'cuspidal']);
    expect(t.rowPartitions).toEqual([]);
    expect(t.columnPartitions).toEqual([]);
    expect(Object.isFrozen(t.classes[3])).toBe(true);
    expect(Object.isFrozen(uc.classes[3])).toBe(true);
  });

  it('matches every generic Green entry, including the cuspidal Springer series', () => {
    const expected = [
      [
        b.pow(2).mul(c).mul(d),
        b.mul(c),
        q.mul(2).add(1).mul(b),
        q.mul(4).add(1),
        q.mul(2).add(1),
        b,
        q.pow(0),
      ],
      [
        a.mul(b).mul(c).mul(d).neg(),
        a.mul(c).neg(),
        b,
        q.mul(2).add(1),
        q.pow(0),
        a.neg(),
        q.pow(0),
      ],
      [a.mul(b).mul(c).mul(d).neg(), b.mul(d), a.neg(), q.mul(-2).add(1), q.pow(0), b, q.pow(0)],
      [
        a.pow(2).mul(b.pow(2)).mul(c),
        a.mul(b.pow(2)).neg(),
        a.mul(b).neg(),
        a.neg(),
        b,
        q.mul(2).add(1),
        q.pow(0),
      ],
      [
        a.pow(2).mul(b.pow(2)).mul(d),
        a.pow(2).mul(b),
        a.mul(b).neg(),
        b,
        a.neg(),
        q.mul(-2).add(1),
        q.pow(0),
      ],
      [
        a.pow(2).mul(c).mul(d),
        a.mul(d).neg(),
        q.mul(2).sub(1).mul(a),
        q.mul(-4).add(1),
        q.mul(-2).add(1),
        a.neg(),
        q.pow(0),
      ],
      [q.mul(0), q.mul(0), q.mul(0), q.pow(2), q.pow(2).neg(), q.pow(2), q.mul(0)],
    ];
    expect(greenTable(G).scalar.map((row) => row.map((p) => p.toJSON()))).toEqual(
      expected.map((row) => row.map((p) => p.toJSON())),
    );
    expect(greenTable(G, 7).scalar).toEqual(at(expected, 7));
  });

  it('matches all ten unipotent rows at q=7 with exact rational coefficients', () => {
    const t = unipotentValues(G, 7);
    expect(t.scalar).toEqual([
      [1n, 1n, 1n, 1n, 1n, 1n, 1n],
      [117649n, 0n, 0n, 0n, 0n, 0n, 0n],
      [5719n, -112n, 7n, 28n, -14n, 14n, 0n],
      [5719n, 231n, 0n, 14n, -14n, 21n, 0n],
      [4256n, 140n, 28n, 14n, -7n, 7n, 0n],
      [9632n, 28n, 28n, -21n, 28n, -21n, 0n],
      [7182n, -21n, -21n, -21n, 28n, -21n, 0n],
      [1806n, 91n, -21n, 14n, -7n, 7n, 0n],
      [5376n, -112n, 0n, 14n, -14n, 21n, 0n],
      [5376n, -112n, 0n, 14n, -14n, 21n, 0n],
    ]);
    expect(t.rowNames).toEqual([
      'phi1,0',
      'phi1,6',
      "phi1,3'",
      "phi1,3''",
      'phi2,1',
      'phi2,2',
      'G2[-1]',
      'G2[1]',
      'G2[zeta3]',
      'G2[zeta3^2]',
    ]);
    expect(unipotentValues(G).scalar[2][0].toJSON()).toEqual({
      coefficients: ['1/3', '0', '1/3', '0', '1/3'],
      valuation: 1,
    });
  });

  it.each([7, 13, 19, 25, 31, 49, 121])(
    'partitions all q^12 unipotent elements for q=%d',
    (field) => {
      const t = unipotentValues(G, field),
        Q = BigInt(field);
      const order = Q ** 6n * (Q ** 6n - 1n) * (Q ** 2n - 1n);
      expect(t.cardClass).toEqual([
        1n,
        Q ** 6n - 1n,
        Q ** 2n * (Q ** 6n - 1n),
        order / (6n * Q ** 4n),
        order / (2n * Q ** 4n),
        order / (3n * Q ** 4n),
        order / Q ** 2n,
      ]);
      expect(t.cardClass.reduce((s, n) => s + n, 0n)).toBe(Q ** 12n);
      expect(t.scalar.every((row) => row.every((x) => typeof x === 'bigint'))).toBe(true);
      expect(t.scalar[0]).toEqual(Array(7).fill(1n));
      expect(t.scalar[1]).toEqual([Q ** 6n, 0n, 0n, 0n, 0n, 0n, 0n]);
      expect(t.fieldSize).toBe(Q);
    },
  );

  it('retains central tori and handles safe-size fields with arbitrarily large values', () => {
    const field = 7n ** 16n;
    const t = unipotentValues(G.product(torus(2)), field);
    expect(t.uc.group.rank).toBe(4);
    expect(t.cardClass.reduce((s, n) => s + n, 0n)).toBe(field ** 12n);
    expect(t.frobeniusPower).toBe(16);
    expect(t.characteristic).toBe(7);
    expect(t.scalar[1][0]).toBe(field ** 6n);
  });

  it('enforces upstream generic normalization and characteristic boundaries', () => {
    for (const p of [2, 3]) expect(() => unipotentClasses(G, p)).toThrow(/good characteristic/);
    for (const field of [2, 3, 4, 9])
      expect(() => greenTable(G, field)).toThrow(/good characteristic/);
    for (const field of [5, 11, 17]) {
      expect(() => greenTable(G, field)).toThrow(/1 modulo 3/);
      expect(() => unipotentValues(G, field)).toThrow(/1 modulo 3/);
    }
    const uc = unipotentClasses(G, 5);
    expect(unipotentValues(uc, 25).characteristic).toBe(5);
    expect(() => unipotentValues(uc, 7)).toThrow(/characteristic/);
    expect(() => greenTable(G, 6)).toThrow(/prime power/);
  });
});
