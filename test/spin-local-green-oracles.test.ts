import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Polynomial,
  spinLocalGreen,
  type Bipartition,
  type SpinLocalGreen,
} from '../src/index.js';
import { signedCharacter } from '../src/unipotent/classical/characters/SignedCharacters.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import type { IccDFixture } from './fixtures/OracleFixtureTypes.ts';

type Series = Pick<
  IccDFixture['cases'][number]['series'][number],
  'rowNames' | 'columnNames' | 'dimBu' | 'scalar'
>;
type Sign = 1 | -1;

const b = readFixture('icc-bc.json', new URL('./fixtures/oracles/icc-bc.json', import.meta.url));
const d = readFixture('icc-d.json', new URL('./fixtures/oracles/icc-d.json', import.meta.url));
const twisted = readFixture(
  'icc-twisted-d.json',
  new URL('./fixtures/oracles/icc-twisted-d.json', import.meta.url),
);
const zero = new Polynomial([]);

// Directly contract the stored Julia IC column, q^b_i P_{ji}, before
// cancelling factors. No Green transformation or table from the evaluator.
function column(series: Series, name: string, characters: readonly bigint[]): Polynomial {
  const row = requiredFixture(series.scalar[series.rowNames.indexOf(name)]);
  let sum = zero;
  for (const [i, entries] of row.entries()) {
    for (const [power, coefficient, imaginary] of entries) {
      if (imaginary !== '0') {
        throw new Error('Expected rational IC coefficients');
      }
      sum = sum.add(new Polynomial([BigInt(coefficient) * characters[i]], power + series.dimBu[i]));
    }
  }
  return sum;
}

// W(B2) in the independent character order of the fixtures.
const classes: readonly (readonly [Bipartition, readonly bigint[]])[] = [
  [
    [[1, 1], []],
    [1n, 2n, 1n, 1n, 1n],
  ],
  [
    [[2], []],
    [-1n, 0n, -1n, 1n, 1n],
  ],
  [
    [[1], [1]],
    [1n, 0n, -1n, 1n, -1n],
  ],
  [
    [[], [2]],
    [-1n, 0n, 1n, 1n, -1n],
  ],
  [
    [[], [1, 1]],
    [1n, -2n, 1n, 1n, 1n],
  ],
];

function verifyRankTwo(block: SpinLocalGreen, series: Series, name: string): void {
  expect(series.columnNames).toEqual(['11.', '1.1', '.11', '2.', '.2']);
  expect(block.untwisted.isZero).toBe(false);
  const split = column(series, name, classes[0][1]);
  expect(split.isZero).toBe(false);
  for (const [cycles, characters] of classes) {
    const result = block.twist(cycles);
    const expected = block.untwisted.mul(column(series, name, characters));
    expect(result.normalized.mul(split).toCanonical(4)).toEqual(expected.toCanonical(4));
    expect(result.value.mul(split).toCanonical(4)).toEqual(
      expected.scale(result.correction).toCanonical(4),
    );
  }
}

it('matches every signed rank-two twist on the Spin₁₁ and both primitive Spin₁₄ columns', () => {
  const spin11 = requiredFixture(
    b.cases.find((c) => c.dimension === 11 && c.characteristic === 0 && c.family === 'spin'),
  );
  const spin14 = requiredFixture(
    d.cases.find((c) => c.rank === 7 && c.characteristic === 0 && c.family === 'spin'),
  );
  const block = spinLocalGreen(27, {
    residualDimension: 3,
    partition: [7, 2, 2],
    signs: [1],
    spinor: -1,
    complete: () => 1,
  });
  verifyRankTwo(
    block,
    requiredFixture(spin11.series.find((s) => s.relativeRank === 2)),
    '722^(z=-1)',
  );
  for (const [primitive, name] of [
    [1, '9221^(omega=i)'],
    [-1, '9221^(omega=-i)'],
  ] as const) {
    const quartic = spinLocalGreen(5, {
      residualDimension: 6,
      form: 'split',
      primitive,
      cutZeroSign: 1,
      partition: [9, 2, 2, 1],
      signs: [-1, -1],
      spinor: 1,
      complete: () => 1,
    });
    verifyRankTwo(
      quartic,
      requiredFixture(spin14.series.find((s) => s.rowNames.includes(name))),
      name,
    );
  }
});

function vectorSeries(form: 'split' | 'nonsplit', rank: number): Series {
  if (form === 'split') {
    const group = requiredFixture(
      d.cases.find((c) => c.characteristic === 0 && c.rank === rank && c.family === 'so'),
    );
    return requiredFixture(group.series.find((s) => s.relativeRank === rank - 2));
  }
  const group = requiredFixture(
    twisted.cases.find((c) => c.characteristic === 0 && c.rank === rank && c.family === 'so-'),
  );
  return requiredFixture(group.series.find((s) => s.relativeRank === rank - 2));
}

it('matches the split and twisted D₄ IC columns on all defect-two supports', () => {
  for (const [form, determinant] of [
    ['split', 1],
    ['nonsplit', -1],
  ] as const) {
    const series = vectorSeries(form, 4);
    for (const [partition, name] of [
      [[5, 3], '53'],
      [[5, 1, 1, 1], '5111'],
      [[3, 1, 1, 1, 1, 1], '311111'],
      [[7, 1], '71'],
      [[3, 2, 2, 1], '3221'],
    ] as const) {
      const block = spinLocalGreen(3, {
        residualDimension: 4,
        form,
        referenceSign: -1,
        partition,
        signs: [1, determinant],
      });
      verifyRankTwo(block, series, name + '^(11)');
    }
  }
});

function characterRow(series: Series, cycles: Bipartition): bigint[] {
  return series.columnNames.map((name) => {
    // At rank six every part is a single digit.
    const [x, y] = name.split('.');
    return signedCharacter([Array.from(x, Number), Array.from(y, Number)], cycles);
  });
}

function product(a: Sign, b: Sign): Sign {
  if (a === b) {
    return 1;
  }
  return -1;
}

it(
  'separates the four interval characters on 7531 over all rational marks of both forms',
  { timeout: 30_000 },
  () => {
    const twist: Bipartition = [[1, 1, 1, 1, 1], [1]];
    const signs = [1, -1] as const;
    for (const [form, determinant] of [
      ['split', 1],
      ['nonsplit', -1],
    ] as const) {
      const series = vectorSeries(form, 8);
      const splitRow = characterRow(series, [[1, 1, 1, 1, 1, 1], []]);
      const twistedRow = characterRow(series, twist);
      const split = [zero, zero, zero, zero];
      const flipped = [zero, zero, zero, zero];
      for (const a of signs) {
        for (const b of signs) {
          for (const c of signs) {
            const block = spinLocalGreen(9, {
              residualDimension: 4,
              form,
              referenceSign: 1,
              partition: [7, 5, 3, 1],
              signs: [product(product(a, b), product(c, determinant)), c, b, a],
            });
            const result = block.twist(twist);
            // Interval masks 001,111,100,010 in increasing length order.
            // The raw Julia component labels below include the D₈ permutation.
            for (const [i, sign] of [c, a * b * c, a, b].entries()) {
              split[i] = split[i].add(block.untwisted.scale(sign));
              flipped[i] = flipped[i].add(result.normalized.scale(sign));
            }
          }
        }
      }
      for (const [i, label] of ['11,2,2', '11,2,11', '11,11,2', '11,11,11'].entries()) {
        const name = '7531^(' + label + ')';
        expect(split[i].isZero).toBe(false);
        const lhs = flipped[i].mul(column(series, name, splitRow));
        const rhs = split[i].mul(column(series, name, twistedRow));
        expect(lhs.toCanonical(1)).toEqual(rhs.toCanonical(1));
      }
    }
  },
);
