import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { orthogonalSpinReturn, orthogonalReturnSum, Rational, CyclotomicHalfPolynomial } = api;
type Sign = 1 | -1;

function ordered(q: number, label: api.OrthogonalReturnParameter): api.OrthogonalReturnOrdered {
  const row = orthogonalSpinReturn(q, label);
  if (row.kind !== 'ordered') {
    throw new Error('Expected two spinor pairs');
  }
  return row;
}

function point(
  partition: readonly number[],
  signs: readonly Sign[],
  side: Sign = 1,
): api.OrthogonalReturnPoint {
  return { primary: [{ eigenvalue: side, partition, signs }], spinor: 1, lift: 1 };
}

// The test of 33.5 uses the difference on su and the two sums on
// u alone. At d=0,k=3 the two size-one chains remain in the exponent.
it('distinguishes the initial copy at defect four and at the repeated staircase', () => {
  for (const q of [3, 5, 7, 9]) {
    const e = (-1) ** ((q - 1) / 2);
    const first = ordered(q, { symbol: [[0, 1, 2, 3], []] });
    const d4 = first.pairSums(point([7, 5, 3, 1], [1, -1, 1, -1]));
    expect(d4[0].toCanonical(1)).toEqual([
      [12, ['3/4']],
      [14, [String(e)]],
      [20, ['1/4']],
    ]);
    expect(d4[0].evaluate(q).toBigInt() % 4n).toEqual(2n);
    expect(d4[1].evaluate(q).toBigInt() % 4n).toEqual(0n);

    const label = { symbol: [[1], [0]], exceptional: [3, 2, 1] } as const;
    const r = ordered(q, label);
    const y: api.OrthogonalReturnPoint = {
      primary: [
        { eigenvalue: 1, partition: [9, 1], signs: [1, 1] },
        { eigenvalue: -1, partition: [5, 1], signs: [-1, -1] },
      ],
      lift: 1,
      spinor: 1,
    };
    const trace = r.trace(y);
    expect(trace.first.difference.isZero).toBe(true);
    expect(trace.second.difference.isZero).toBe(false);
    expect(r.pairSums(y).every((x) => x.isZero)).toBe(true);
    const u = point([9, 5, 1, 1], [1, -1, -1]);
    const sums = r.pairSums(u);
    expect(sums[0].toCanonical(1)).toEqual([
      [8, ['-1']],
      [10, [String(e)]],
    ]);
    expect(sums[0].evaluate(q).toBigInt() % 4n).toBe(0n);
    expect(((sums[1].evaluate(q).toBigInt() % 4n) + 4n) % 4n).toBe(2n);
    expect(ordered(q, { ...label, symbol: [[0], [1]] }).pairSums(u)).toEqual([sums[1], sums[0]]);
  }
}, 30000);

it('propagates the pair permutation along positive c and x edges in either field branch', () => {
  for (const q of [3, 5, 9]) {
    const e = (-1) ** ((q - 1) / 2);
    for (const [r, a] of [
      [2, 0],
      [4, 0],
      [5, 0],
      [1, 2],
      [2, 3],
      [1, 4],
    ]) {
      let symbol: api.OrthogonalReturnParameter['symbol'] = [[r], [0]];
      if (a % 2 === 1) {
        symbol = [[0, r], []];
      }
      const exceptional = [a].filter((n) => n !== 0);
      const row = ordered(q, { symbol, exceptional });
      const p = point([row.dimension - 1, 1], [1, 1]);
      const [first, second] = row.pairSums(p);
      let sign = (-1) ** r;
      if (e === 1) {
        sign *= (-1) ** Math.floor(a / 2);
      }
      expect(first.toCanonical(1)).toEqual([
        [0, [sign + '/2']],
        [2, [sign * e + '/2']],
      ]);
      expect(second.toCanonical(1)).toEqual([
        [0, [sign + '/2']],
        [2, [-sign * e + '/2']],
      ]);
      if (a % 2 === 0) {
        const reversed = ordered(q, { symbol: [symbol[1], symbol[0]], exceptional });
        expect(reversed.pairSums(p)).toEqual([second, first]);
        expect(reversed.values(p)).toEqual([...row.values(p)].reverse());
      }
    }
  }
}, 30000);

// CTblLib 1.3.11 ctoorth2.tbl, degree 1456 over O8+(3).
// The external column order is ambiguous under triality.
it('recovers the split quartet with its two spinor orders and central character', () => {
  for (const orientation of [1, -1] as const) {
    for (const volume of [0, 1] as const) {
      const row = ordered(3, { symbol: [[2], [0]], orientation, volume });
      expect(row.ordinary.unipotent().total.evaluate(3).toBigInt()).toBe(4n * 1456n);
      const p = point([7, 1], [1, 1]);
      const values = row.values(p);
      expect(values.flat().map((x) => x.evaluate(3).toBigInt())).toEqual([-2n, 1n, 1n, 1n]);
      expect(row.values({ ...p, spinor: -1 })[0]).toEqual([...values[0]].reverse());
      const translated = row.values(point([7, 1], [1, 1], -1));
      expect(translated.flat()).toEqual(values.flat().map((x) => x.scale(row.beta)));
    }
  }
});

it('uses the full four-row total on the half-spin image with no supplied sum', () => {
  const row = ordered(5, { symbol: [[3], [0]] });
  const p: api.OrthogonalReturnPoint = {
    primary: [{ degree: 1, sign: 1, phase: new Rational(1, 4), partition: [6] }],
    orientation: 'even',
    spinor: 1,
    lift: 1,
    transport: 1,
  };
  const h = row.halfSpin();
  const marks = { lift: 1, spinor: 1, transport: 1 } as const;
  const values = h.lifting(p, marks);
  expect(values.map((x) => x.toCanonical(1))).toEqual([
    [
      [0, ['1']],
      [3, ['-1']],
    ],
    [
      [0, ['1']],
      [3, ['1']],
    ],
  ]);
  expect(values).toEqual(h.lifting(p, marks, row.ordinary.value(p).total));
  expect(h.lifting(p, { ...marks, lift: -1 })[0].toCanonical(1)).toEqual([[0, ['1']]]);
});

it('agrees with the independent connected fork tori including both types of x return', () => {
  for (const q of [3, 5]) {
    for (const exceptional of [[], [2], [1, 1], [3, 1], [2, 2]]) {
      const parameter = { symbol: [[1], [1]], exceptional } as const;
      const row = orthogonalSpinReturn(q, parameter);
      if (row.kind !== 'fork') {
        throw new Error('Expected one spinor pair');
      }
      const sum = orthogonalReturnSum(q, parameter).unipotent();
      expect(sum.graph.isZero).toBe(true);
      expect(sum.total).toEqual(
        CyclotomicHalfPolynomial.of(row.ordinary.constituentDegree).scale(2),
      );
      if (exceptional.length === 0 && q === 3) {
        const p = point([3, 2, 2, 1], [1, 1]);
        expect(row.values(p).map((x) => x.evaluate(3).toBigInt())).toEqual([-36n, 45n]);
      }
    }
  }
}, 15000);
