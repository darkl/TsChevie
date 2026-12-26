import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { graphSpinCharacter, Rational } = api;
type Sign = 1 | -1;
function regular(r: number, sign: Sign = 1): api.GraphSpinPoint {
  return {
    primary: [{ eigenvalue: 1, partition: [4 * r - 1, 1], signs: [sign, sign] }],
    spinor: 1,
  };
}

// CTblLib 1.3.9, O8+(3) and the projective rows of 2.O8+(3).
// On 68–71 the trivial packets are J−3P. Their two constituent
// differences have disjoint supports, independently of triality.
it('recovers the two semisimple packets and both Steinberg packets on the four regular marks', () => {
  for (const [symbol, degree, steinberg] of [
    [[[2], [0]], 2275n, false],
    [[[0, 2], []], 1456n, false],
    [
      [
        [1, 2],
        [0, 1],
      ],
      184275n,
      true,
    ],
    [[[0, 1, 2], [1]], 117936n, true],
  ] as const) {
    const row = graphSpinCharacter(3, { symbol });
    if (row.kind !== 'ordered') {
      throw new Error('The regular packets use unequal rows');
    }
    expect(row.centralSign).toBe(row.delta);
    expect(row.sigma).toEqual([1, -1]);
    expect(row.ordinary.map((c) => c.constituent)).toEqual(['-', '+']);
    const id: api.GraphSpinPoint = {
      primary: [{ eigenvalue: 1, partition: Array<number>(8).fill(1), signs: [1] }],
      spinor: 1,
    };
    const identity = row.values(id, {});
    for (const x of identity.flat()) {
      expect(x.evaluate(3).toBigInt()).toBe(degree);
    }
    const matrix: bigint[][] = [];
    for (const primitive of [1, -1] as const) {
      for (const spinor of [1, -1] as const) {
        const point = { ...regular(2, primitive), spinor };
        const t = row.trace(point);
        if (steinberg) {
          expect(t.fourier?.isZero).toBe(true);
        } else {
          expect(t.fourier?.toCanonical(1)).toEqual([[2, [String(-spinor)]]]);
        }
        let label = '71(2)';
        if (primitive === -1) {
          label = '71(11)';
        }
        matrix.push(
          row
            .values(point, { plusOne: label })
            .flat()
            .map((x) => x.evaluate(3).toBigInt()),
        );
      }
    }
    for (const a of [...matrix, ...matrix.map((_, i) => matrix.map((c) => c[i]))]) {
      const sorted = [...a].sort((x, y) => Number(x - y));
      if (steinberg) {
        expect(sorted).toEqual([0n, 0n, 0n, 0n]);
      } else {
        expect(sorted).toEqual([-2n, 1n, 1n, 1n]);
      }
    }
  }
});

it('uses the quadratic reflection sign on both dual plane types, including nonsquare two and nonprime fields', () => {
  for (const field of [3, 5, 7, 9, 25, 27]) {
    for (const symbol of [
      [[1], [0]],
      [[0, 1], []],
    ] as const) {
      const row = graphSpinCharacter(field, { symbol });
      let constituent = '+';
      if (field % 8 === 3 || field % 8 === 5) {
        constituent = '-';
      }
      expect(row.ordinary[0].constituent).toBe(constituent);
      const point = regular(1);
      const t = row.trace(point);
      let phase = ['1', '0'];
      if (field % 4 === 3) {
        phase = ['0', '1'];
      }
      expect(t.differences[0].toCanonical(4)).toEqual([[1, phase]]);
      expect(t.differences[1].isZero).toBe(true);
      const neg: api.GraphSpinPoint = {
        primary: [{ eigenvalue: -1, partition: [3, 1], signs: [1, 1] }],
        spinor: 1,
      };
      expect(row.even(neg).difference).toEqual(t.differences[0].scale(row.centralSign));
      expect(row.even({ ...point, lift: -1 }).difference).toEqual(t.differences[0]);
    }
  }
});

it('keeps the two relative forks through the actual matching frame', () => {
  const point: api.GraphSpinPoint = {
    primary: [{ degree: 1, sign: 1, phase: new Rational(1, 6), partition: [4] }],
    orientation: 'even',
    spinor: 1,
    conjugateSpinor: 1,
    transport: 1,
  };
  const symbol = [[1], [1]] as const;
  for (const matching of [1, -1] as const) {
    const r = graphSpinCharacter(7, { symbol, matching });
    if (r.kind !== 'forks') {
      throw new Error('An equal symbol has two relative forks');
    }
    expect(r.matchingSign).toBe(matching);
    const t = r.trace(point);
    expect(t.fourier).toBeUndefined();
    const index = Number(matching === -1);
    expect(t.differences[index].toCanonical(1)).toEqual([[2, ['1']]]);
    expect(t.differences[1 - index].isZero).toBe(true);
    const reflected: api.GraphSpinPoint = { ...point, orientation: 'odd', conjugateSpinor: -1 };
    const reversed = r.trace(reflected);
    expect(reversed.differences[1 - index]).toEqual(t.differences[index]);
    const values = r.values(point, {});
    expect(values[index].map((x) => x.toCanonical(1))).toEqual([
      [
        [0, ['1/2']],
        [2, ['1/2']],
      ],
      [
        [0, ['1/2']],
        [2, ['-1/2']],
      ],
    ]);
    expect(values[1 - index].every((x) => x.isZero)).toBe(true);
    expect(r.values(reflected, {})[1 - index]).toEqual(values[index]);
    const unitary: api.GraphSpinPoint = {
      ...point,
      primary: [{ degree: 1, sign: -1, phase: new Rational(1, 8), partition: [4] }],
    };
    expect(r.values(unitary, {})).toEqual(values);
    const { conjugateSpinor, ...unmarked } = point;
    expect(() => r.trace(unmarked)).toThrow(/pullback/);
    for (const [i, pair] of values.entries()) {
      expect(pair[0].add(pair[1].scale(-1)).toCanonical(8)).toEqual(
        t.differences[i].toCanonical(8),
      );
    }
    expect(() => r.trace({ ...point, orientation: 'unique' })).toThrow(/orientation/);
  }
});

it('checks the spinor kernel, Witt form and native connected partition before assembly', () => {
  const row = graphSpinCharacter(3, { symbol: [[2], [0]] });
  expect(() => row.sums(regular(2), {})).toThrow(/partition/);
  expect(() =>
    row.trace({ primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, -1] }], spinor: 1 }),
  ).toThrow(/Witt form/);
  expect(() =>
    row.trace({ primary: [{ eigenvalue: -1, partition: [7, 1], signs: [1, -1] }], spinor: 1 }),
  ).toThrow(/spinor kernel/);
  expect(() => graphSpinCharacter(3, { symbol: [[2], [0]], matching: 1 })).toThrow(/equal rows/);
});
