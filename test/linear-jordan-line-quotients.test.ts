import { expect, it } from 'vitest';
import { q } from '../src/index.js';
import { linearJordanLineQuotients } from '../src/unipotent/class-functions/symbolic/signed-cycles/LinearBlocks.js';

it('counts every line-height branch with exact Hall polynomials', () => {
  const branches = linearJordanLineQuotients([3, 2, 1]);
  expect(branches.map((b) => b.partition)).toEqual([
    [3, 2],
    [3, 1, 1],
    [2, 2, 1],
  ]);
  expect(branches.map((b) => String(b.lineCount))).toEqual(['q^2', 'q', '1']);
  const repeated = linearJordanLineQuotients([3, 3, 2, 1, 1]);
  expect(repeated.map((b) => b.partition)).toEqual([
    [3, 3, 2, 1],
    [3, 3, 1, 1, 1],
    [3, 2, 2, 1, 1],
  ]);
  expect(repeated.map((b) => String(b.lineCount))).toEqual(['q^4 + q^3', 'q^2', 'q + 1']);
  expect(linearJordanLineQuotients([2, 2]).map((b) => [b.partition, String(b.lineCount)])).toEqual([
    [[2, 1], 'q + 1'],
  ]);
  expect(linearJordanLineQuotients([1]).map((b) => [b.partition, String(b.lineCount)])).toEqual([
    [[], '1'],
  ]);
});

it('exhausts the fixed eigenlines in general rank and snapshots every quotient partition', () => {
  const partition = [10, 10, 7, 7, 7, 5, 3, 2, 2, 1, 1, 1];
  const branches = linearJordanLineQuotients(partition);
  const sum = branches.reduce((s, b) => s.add(b.lineCount), q.mul(0));
  expect(sum.equals(q.pow(partition.length).sub(1).divExact(q.sub(1)))).toBe(true);
  expect(branches.every((b) => b.partition.reduce((s, p) => s + p, 0) === 55)).toBe(true);
  expect(Object.isFrozen(branches)).toBe(true);
  expect(branches.every((b) => Object.isFrozen(b) && Object.isFrozen(b.partition))).toBe(true);
  partition[0] = 100;
  expect(branches.every((b) => b.partition[0] === 10)).toBe(true);
});
