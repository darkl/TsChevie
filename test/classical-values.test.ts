// Rank-two regression values follow MIT Chevie.jl src/Ucl.jl and weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012; Copyright (c) 2025 Jean Michel
// and contributors. See LICENSES/Chevie.jl.txt.
import { expect, it } from 'vitest';
import { greenTable, rootdatum, torus, unipotentClasses, unipotentValues } from '../src/index.js';
it.each([
  ['pso', 5],
  ['psp', 4],
] as const)('computes the full %s rank-two case', (family, n) => {
  const G = rootdatum(family, n),
    g = greenTable(G, 3),
    u = unipotentValues(G, 3);
  expect(g.scalar).toHaveLength(5);
  expect(g.scalar[0]).toHaveLength(5);
  expect(u.scalar).toHaveLength(6);
  expect(g.cardClass.reduce((s, x) => s + x, 0n)).toBe(3n ** 8n);
  expect(u.scalar.some((row) => row.every((x) => x === 1n))).toBe(true);
  expect(greenTable(G).specialize(27).scalar).toEqual(greenTable(G, 27).scalar);
});
it('retains nonprincipal Springer rows in B4 and split central tori', () => {
  const G = rootdatum('pso', 9),
    g = greenTable(G, 5),
    u = unipotentValues(G, 5);
  expect(g.scalar).toHaveLength(21);
  expect(u.scalar).toHaveLength(25);
  expect(g.cardClass.reduce((s, x) => s + x, 0n)).toBe(5n ** 32n);
  expect(greenTable(G.product(torus(1)), 5).scalar).toEqual(g.scalar);
  expect(greenTable(rootdatum('csp', 6), 3).scalar).toEqual(
    greenTable(rootdatum('psp', 6), 3).scalar,
  );
});
it('selects characteristic-two data and requests explicit odd-characteristic Sp half-powers', () => {
  expect(greenTable(rootdatum('psp', 4), 4).characteristic).toBe(2);
  expect(greenTable(unipotentClasses(rootdatum('pso', 5), 2)).columnNames).toHaveLength(6);
  expect(() => greenTable(rootdatum('sp', 4), 3)).toThrow(/squareRoots/);
});

it.each([
  ['pso', 11, 5],
  ['psp', 12, 6],
] as const)(
  'checks independent higher-rank invariants for %s%s',
  (family, n, rank) => {
    const G = rootdatum(family, n),
      g = greenTable(G, 3),
      u = unipotentValues(G, 3);
    const identity = g.classes.findIndex(([c]) => g.uc.classes[c].partition.every((x) => x === 1));
    expect(g.cardClass[identity]).toBe(1n);
    expect(g.cardClass.every((x) => x > 0n)).toBe(true);
    expect(g.cardClass.reduce((s, x) => s + x, 0n)).toBe(3n ** BigInt(2 * rank * rank));
    expect(
      u.scalar.some((row) =>
        row.every((x, j) => x === (j === identity ? 3n ** BigInt(rank * rank) : 0n)),
      ),
    ).toBe(true);
    expect(u.scalar.some((row) => row.every((x) => x === 1n))).toBe(true);
    let flag = 1n;
    for (let i = 1; i <= rank; i++) {
      flag *= (3n ** BigInt(2 * i) - 1n) / 2n;
    }
    expect(g.scalar[0][identity]).toBe(flag);
    expect(u.rowSymbols?.every((s) => s.rank === rank)).toBe(true);
    expect(g.rowBipartitions?.length).toBe(g.scalar.length);
  },
  120000,
);

it('matches the complete pso5(3) green regression table', () => {
  expect(greenTable(rootdatum('pso', 5), 3).scalar).toEqual([
    [160n, 10n, 4n, 16n, 1n],
    [-80n, 4n, -2n, -8n, 1n],
    [40n, -2n, -8n, 4n, 1n],
    [-80n, -2n, 4n, 10n, 1n],
    [64n, -2n, 4n, -8n, 1n],
  ]);
});

it('matches the complete pso5(3) unipotent regression table', () => {
  expect(unipotentValues(rootdatum('pso', 5), 3).scalar).toEqual([
    [15n, 3n, 0n, -3n, 0n],
    [24n, 3n, 0n, 6n, 0n],
    [81n, 0n, 0n, 0n, 0n],
    [1n, 1n, 1n, 1n, 1n],
    [15n, 0n, 3n, 6n, 0n],
    [6n, 0n, 3n, -3n, 0n],
  ]);
});

it('matches the complete psp4(3) green regression table', () => {
  expect(greenTable(rootdatum('psp', 4), 3).scalar).toEqual([
    [10n, 4n, 160n, 16n, 1n],
    [-2n, 4n, -80n, 10n, 1n],
    [-2n, -8n, 40n, 4n, 1n],
    [4n, -2n, -80n, -8n, 1n],
    [-2n, 4n, 64n, -8n, 1n],
  ]);
});

it('matches the complete psp4(3) unipotent regression table', () => {
  expect(unipotentValues(rootdatum('psp', 4), 3).scalar).toEqual([
    [0n, 3n, 15n, 6n, 0n],
    [3n, 0n, 24n, 6n, 0n],
    [0n, 0n, 81n, 0n, 0n],
    [1n, 1n, 1n, 1n, 1n],
    [3n, 0n, 15n, -3n, 0n],
    [0n, 3n, 6n, -3n, 0n],
  ]);
});

it('preserves recorded odd characteristics and rejects mismatched fields', () => {
  const G = rootdatum('psp', 6),
    uc = unipotentClasses(G, 3);
  expect(greenTable(uc, 27).scalar).toEqual(greenTable(G, 27).scalar);
  expect(() => unipotentValues(uc, 5)).toThrow(/characteristic/);
});
