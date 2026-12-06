import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  greenTable,
  LaurentPolynomial,
  rootdatum,
  torus,
  unipotentClasses,
  unipotentValues,
} from '../src/index.js';
import { integralPolynomial } from './fixtures/FixtureTypes.ts';

describe('Green and unipotent value API: split type A1', () => {
  it('computes GL2(2) with torus rows and geometric class columns', () => {
    const G = rootdatum('gl', 2);
    const green = greenTable(G, 2);
    expect(green.scalar).toEqual([
      [3n, 1n],
      [-1n, 1n],
    ]);
    expect(green.columnPartitions).toEqual([[1, 1], [2]]);
    expect(green.rowPartitions).toEqual([[1, 1], [2]]);
    expect(green.cardClass).toEqual([1n, 3n]);
  });

  it('computes the Steinberg and trivial character values with explicit labels', () => {
    const values = unipotentValues(rootdatum('gl', 2), 3);
    const rows = new Map(
      values.rowPartitions.map((partition, i) => [partition.join(','), values.scalar[i]]),
    );
    expect(rows.get('2')).toEqual([1n, 1n]);
    expect(rows.get('1,1')).toEqual([3n, 0n]);
    expect(values.cardClass).toEqual([1n, 8n]);
  });

  it('keeps characteristic and root datum restrictions explicit', () => {
    const uc = unipotentClasses(rootdatum('gl', 2), 2);
    expect(
      unipotentValues(uc, 4)
        .scalar.flat()
        .every((x) => typeof x === 'bigint'),
    ).toBe(true);
    expect(() => unipotentValues(uc, 3)).toThrow(/characteristic/);
    expect(() => greenTable(rootdatum('gl', 2), 6)).toThrow(/prime power/);
    expect(() => greenTable(rootdatum('sl', 2), 3)).toThrow(/squareRoots/);
    expect(() => greenTable(rootdatum('sp', 4), 3)).toThrow(/squareRoots/);
  });
});

it('specializes a reusable generic Green table without changing its coefficients', () => {
  const table = greenTable(rootdatum('gl', 2));
  expect(table.scalar[0][0].toJSON()).toEqual({ coefficients: ['1', '1'], valuation: 0 });
  for (const q of [2, 3, 4, 5, 8, 9, 16]) {
    const values = table.specialize(q);
    expect(values.scalar).toEqual([
      [BigInt(q + 1), 1n],
      [BigInt(1 - q), 1n],
    ]);
    expect(values.cardClass.reduce((s, x) => s + x, 0n)).toBe(BigInt(q) ** 2n);
  }
  expect(table.scalar[0][0].toJSON()).toEqual({ coefficients: ['1', '1'], valuation: 0 });
});

it('specializes large finite fields to exact bigint values', () => {
  const table = greenTable(rootdatum('pgl', 2), 2n ** 40n);
  expect(table.frobeniusPower).toBe(40);
  expect(table.characteristic).toBe(2);
  expect(table.cardClass).toEqual([1n, 2n ** 80n - 1n]);
});

it('computes GL3(2) Green and unipotent values end to end', () => {
  const G = rootdatum('gl', 3);
  expect(greenTable(G, 2).scalar).toEqual([
    [21n, 5n, 1n],
    [-7n, 1n, 1n],
    [3n, -1n, 1n],
  ]);
  expect(unipotentValues(G, 2).scalar).toEqual([
    [8n, 0n, 0n],
    [6n, 2n, 0n],
    [1n, 1n, 1n],
  ]);
  expect(greenTable(G, 2).cardClass).toEqual([1n, 21n, 42n]);
});

it.each([2, 3, 4, 5, 6, 7, 8])('checks type A invariants for GL%d', (n) => {
  const G = rootdatum('gl', n),
    values = unipotentValues(G),
    green = greenTable(G);
  const N = (n * (n - 1)) / 2;
  expect(values.scalar[0][0].equals(new LaurentPolynomial([1n], N))).toBe(true);
  expect(values.scalar[0].slice(1).every((p) => p.isZero)).toBe(true);
  expect(values.scalar.at(-1)!.every((p) => p.equals(1))).toBe(true);
  expect(
    [...values.scalar.flat(), ...green.scalar.flat()].every((p) => p.isZero || p.valuation >= 0),
  ).toBe(true);
  const count = values.cardClass.reduce<LaurentPolynomial>(
    (sum, p) => sum.add(integralPolynomial(api, p)),
    new LaurentPolynomial([]),
  );
  expect(count.equals(new LaurentPolynomial([1n], n * (n - 1)))).toBe(true);
  let flags = 1n;
  for (let i = 1; i <= n; i++) {
    flags *= 2n ** BigInt(i) - 1n;
  }
  expect(green.specialize(2).scalar[0][0]).toBe(flags);
  expect(green.scalar.every((row) => row.at(-1)!.equals(1))).toBe(true);
});

it('uses semisimple rank while retaining a connected central torus', () => {
  const G = rootdatum('gl', 3).product(torus(2));
  expect(G.rank).toBe(5);
  expect(greenTable(G, 2).scalar).toEqual(greenTable(rootdatum('pgl', 3), 2).scalar);
  expect(unipotentValues(G, 2).cardClass).toEqual([1n, 21n, 42n]);
});

it('supports direct products and rejects coupled quotients and malformed finite fields', () => {
  expect(() => greenTable(rootdatum('F4'), 3)).toThrow(/exact/);
  expect(greenTable(rootdatum('gl', 2).product(rootdatum('gl', 2)), 2).scalar[0][0]).toBe(9n);
  expect(() => greenTable(rootdatum('so', 4), 2)).toThrow(/integral lattice factors/);
  expect(() => unipotentClasses(rootdatum('gl', 2), 4)).toThrow(/prime/);
  for (const q of [0, 1, 6, 12, 2.5]) {
    expect(() => greenTable(rootdatum('gl', 2), q)).toThrow();
  }
});
