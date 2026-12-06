import { expect, it } from 'vitest';
import { IntegerLattice } from '../src/index.js';

it('reduces large bigint generators without rounding their parity', () => {
  const lattice = new IntegerLattice([
    [9007199254740993n, 0n],
    [2n, 0n],
    [0n, 1n],
  ]);
  expect(lattice.basis).toEqual([
    [1, 0],
    [0, 1],
  ]);
  expect(lattice.quotient).toEqual({ freeRank: 0, torsion: [] });
});

it('retains safe numeric generators and rejects unsafe numeric input', () => {
  expect(
    new IntegerLattice([
      [2, 0],
      [0, 3],
    ]).quotient.torsion,
  ).toEqual([6n]);
  expect(() => new IntegerLattice([[Number.MAX_SAFE_INTEGER + 1]])).toThrow(/safe/);
});
