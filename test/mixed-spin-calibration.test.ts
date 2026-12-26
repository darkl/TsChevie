import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { mixedSpinCharacter, Rational } = api;

it('uses the four native SO columns in the first later B primitive and reuses the resulting order', () => {
  const parameter: api.MixedSpinParameter = {
    symbol: [[0, 1, 2], []],
    multiplier: new Rational(0),
    exceptional: { phase: new Rational(1, 4), partition: [1] },
  };
  const y: api.MixedSpinPoint = {
    primary: [
      { eigenvalue: 1, partition: [1], signs: [1] },
      { eigenvalue: -1, partition: [7, 3], signs: [1, 1] },
    ],
    lift: 1,
    spinor: 1,
  };
  const seen = new Set<string>();
  const columns: Readonly<Record<string, { plusOne: string; minusOne?: string }>> = {
    '731': { plusOne: '731(11,11)' },
    '7': { plusOne: '7', minusOne: '2,2(11)' },
    '3': { plusOne: '2', minusOne: '71(11)' },
    '1': { plusOne: '1', minusOne: '73(11)' },
  };
  const row = mixedSpinCharacter(9, {
    ...parameter,
    calibrationPoint(test: api.MixedSpinTest): api.MixedSpinTestMarks {
      expect(test.lengths).toEqual([7, 3, 1]);
      const key = test.primary[0].partition.join('');
      expect(test.starting).toBe(key === '1');
      if (seen.has(key)) {
        throw new Error('Recomputed a calibrated symbol line');
      }
      seen.add(key);
      return { column: columns[key], spinor: 1, complete: () => 1, transport: 1 };
    },
  });
  if (row.kind !== 'spinor') {
    throw new Error('Expected a pair of Spin characters');
  }
  expect(row.trace(y).difference.toCanonical(1)).toEqual([[7, ['-1']]]);
  expect(seen.size).toBe(4);
  expect(row.values(y, columns['1']).map((v) => v.evaluate(9).toBigInt())).toEqual([-1116n, 1071n]);
  expect(row.trace({ ...y, spinor: -1 }).difference.toCanonical(1)).toEqual([[7, ['1']]]);
  expect(() => mixedSpinCharacter(9, parameter).even(y)).toThrow(/subgroup/);
}, 20000);
