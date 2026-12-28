import { expect, it, vi } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { weylCharacterTable } from '../src/hecke/weyl/index.js';

it('uses hook dimensions and on-demand character formulas above safe group orders', async () => {
  const A = await weylCharacterTable(new Coxeter('A', 25));
  expect(A.order > BigInt(Number.MAX_SAFE_INTEGER)).toBe(true);
  const a = A.rowIndex({ family: 'A', partition: [13, 13] });
  expect(A.row(a).degree).toBe(742900n);
  expect(A.value(a, 0)).toBe(742900n);
  const c = A.classIndex({ family: 'A', partition: [26] });
  expect(A.value(a, c)).toBe(0n);
  expect(A.power(c, 13)).toBe(A.classIndex({ family: 'A', partition: Array<number>(13).fill(2) }));
  // This pairing is known symbolically, without iterating p(26) classes.
  expect(A.character(a).scalarProduct(A.character(a), { maxClasses: 0 }).equals(1)).toBe(true);
});

it('computes independent B12 degree and reflection traces by tableau contents', async () => {
  const B = await weylCharacterTable(new Coxeter('B', 12));
  const i = B.rowIndex({
    family: 'B',
    bipartition: [
      [6, 1],
      [3, 2],
    ],
  });
  const special = B.classIndex({ family: 'B', bipartition: [Array<number>(11).fill(1), [1]] });
  const chain = B.classIndex({ family: 'B', bipartition: [[2, ...Array<number>(10).fill(1)], []] });
  // binomial(12,7) * f^(6,1) * f^(3,2) = 792 * 6 * 5.
  expect(B.row(i).degree).toBe(23760n);
  expect(B.value(i, special)).toBe(3960n); // degree * (7-5)/12.
  expect(B.value(i, chain)).toBe(5760n); // degree * (14+2)/binomial(12,2).
  expect(B.character(i).multiplicity(i, { maxClasses: 0 }).equals(1)).toBe(true);
  expect(B.constant(2).tensor(B.character(i)).degree.equals(47520)).toBe(true);
});

it('retains both D12 split constituents and class orientations', async () => {
  const D = await weylCharacterTable(new Coxeter('D', 12));
  const parameter = {
    family: 'D' as const,
    bipartition: [
      [3, 2, 1],
      [3, 2, 1],
    ] as const,
  };
  const a = D.rowIndex({ ...parameter, degeneracy: 0 }),
    b = D.rowIndex({ ...parameter, degeneracy: 1 });
  expect(D.row(a).degree).toBe(118272n); // binomial(12,6) * 16^2 / 2.
  const cls = { family: 'D' as const, bipartition: [Array<number>(6).fill(2), []] as const };
  const x = D.classIndex({ ...cls, degeneracy: 0 }),
    y = D.classIndex({ ...cls, degeneracy: 1 });
  expect(D.value(a, x) - D.value(b, x)).toBe(1024n); // 2^6 f^(3,2,1).
  expect(D.value(a, y) - D.value(b, y)).toBe(-1024n);
  expect(D.value(a, x)).toBe(D.value(b, y));
  expect(() => D.classIndex(cls)).toThrow(/axis/);
});

it('enforces explicit resource bounds only when class/support enumeration is needed', async () => {
  const T = await weylCharacterTable(new Coxeter('A', 3));
  const f = T.classFunction(() => 1);
  expect(() => f.scalarProduct(f, { maxClasses: 4 })).toThrow(/maxClasses/);
  expect(f.scalarProduct(f, { maxClasses: 5 }).equals(1)).toBe(true);
  expect(() => [
    ...T.character(1).tensor(T.character(1)).decompose({ maxConstituents: 3 }),
  ]).toThrow(/maxConstituents/);
  expect([...T.character(1).sub(T.character(1)).decompose()]).toEqual([]);
  const input = [1, 0, 0, 0, 0],
    snapshot = T.classFunction(input);
  input[0] = 7;
  expect(snapshot.degree.equals(1)).toBe(true);
  const callback = vi.fn(() => 1);
  const lazy = T.classFunction(callback);
  expect(callback).not.toHaveBeenCalled();
  lazy.value(2);
  lazy.value(2);
  expect(callback).toHaveBeenCalledTimes(1);
});

it('keeps known zero operations exact without enumerating an unstructured callback', async () => {
  const T = await weylCharacterTable(new Coxeter('A', 3));
  const callback = vi.fn(() => 7),
    f = T.classFunction(callback),
    zero = T.constant(0);
  expect(zero.scalarProduct(f, { maxClasses: 0 }).equals(0)).toBe(true);
  expect(f.scalarProduct(zero, { maxClasses: 0 }).equals(0)).toBe(true);
  expect([...zero.tensor(f).decompose({ maxClasses: 0 })]).toEqual([]);
  expect(f.tensor(zero).value(2).equals(0)).toBe(true);
  expect(callback).not.toHaveBeenCalled();
});
