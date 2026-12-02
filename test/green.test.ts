import { describe, expect, it } from 'vitest';
import { rootdatum, greenTable, unipotentValues, unipotentClasses } from '../src/index.js';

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
    expect(() => greenTable(rootdatum('sl', 2), 3)).toThrow(/connected/);
    expect(() => greenTable(rootdatum('sp', 4), 3)).toThrow(/type A/);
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
