import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational, ClassicalSymbol, CyclotomicHalfPolynomial: Polynomial, CyclotomicNumber } = api;
const i = CyclotomicNumber.rootOfUnity(4);
const zero = new Polynomial([]);
const empty: api.Bipartition = [[], []];

function symbol(pair: api.Bipartition, height: number = 1): api.ClassicalSymbol {
  return ClassicalSymbol.fromBipartition(pair, 2 * height + 1);
}

function series(
  pair: api.Bipartition,
  height: number,
  field: number,
  referenceLift: 1 | -1 = 1,
): api.QuadraticSpinSeries {
  return api.quadraticSpinSeries(field, {
    symbol: symbol(pair, height).rows,
    multiplier: new Rational(1, field - 1),
    referenceLift,
  });
}

function insert(
  pair: api.Bipartition,
  lengths: readonly number[],
  height: number = 1,
): Map<string, bigint> {
  const cycles = lengths.map((n): api.QuadraticSpinCycle => {
    if (n < 0) {
      return { length: -n, sign: -1 };
    }
    return { length: n, sign: 1 };
  });
  const terms = api.quadraticSpinInduction(symbol(pair, height).rows, cycles);
  return new Map(terms.map((t) => [t.symbol.toString(), t.coefficient]));
}

it('inserts a negative cycle by hooks in each colour, including a nonempty residual label', () => {
  const expected = new Map([
    [symbol([[2], [1]]).toString(), 1n],
    [symbol([[1, 1], [1]]).toString(), -1n],
    [symbol([[], [3]]).toString(), -1n],
    [symbol([[], [1, 1, 1]]).toString(), 1n],
  ]);
  expect(insert([[], [1]], [-2])).toEqual(expected);
  expect(insert(empty, [])).toEqual(new Map([[symbol(empty).toString(), 1n]]));
  expect(insert(empty, [1, 1]).get(symbol([[1], [1]]).toString())).toBe(2n);
  expect(insert(empty, [1, -1])).toEqual(
    new Map([
      [symbol([[2], []]).toString(), 1n],
      [symbol([[1, 1], []]).toString(), 1n],
      [symbol([[], [2]]).toString(), -1n],
      [symbol([[], [1, 1]]).toString(), -1n],
    ]),
  );
});

it('composes the row-normalized operators in either order and keeps the defect at high rank', () => {
  const seed: api.Bipartition = [[2, 1], [1]];
  expect(insert(seed, [1, -3, 2], 4)).toEqual(insert(seed, [-3, 2, 1], 4));
  const terms = insert(empty, [-11], 10);
  expect(terms.size).toBe(22);
  expect(terms.get(symbol([[11], []], 10).toString())).toBe(1n);
  expect(terms.get(symbol([[], [8, 1, 1, 1]], 10).toString())).toBe(1n);
});

const types: readonly api.Bipartition[] = [
  [[3], []],
  [[2, 1], []],
  [[1, 1, 1], []],
  [[2], [1]],
  [[1, 1], [1]],
  [[1], [2]],
  [[1], [1, 1]],
  [[], [3]],
  [[], [2, 1]],
  [[], [1, 1, 1]],
];

it('inverts the full signed W₃ cycle matrix by the independent removal character and centralizer', () => {
  const columns = types.map(([x, y]) => insert(empty, [...x, ...y.map((t) => -t)], 2));
  for (const [r, type] of types.entries()) {
    const row = series(type, 2, 3);
    expect(row.bipartition).toEqual(type);
    for (const [s, target] of types.entries()) {
      let sum = new Rational(0);
      for (const { cycles, coefficient } of row.weights) {
        const w = types.findIndex((t) => JSON.stringify(t) === JSON.stringify(cycles));
        const multiplicity = columns[w].get(symbol(target, 2).toString()) ?? 0n;
        sum = sum.add(coefficient.mul(multiplicity));
      }
      expect(sum.equals(Number(r === s))).toBe(true);
    }
  }
});

// Here g_q is the selected square root in Section 24. It is independent
// of the trace-character convention for the defect-one calculation.
it('enlarges T_d for either eigenvalue and normalizes at the actual reference lift', () => {
  for (const field of [3, 5, 7, 9, 25, 27]) {
    const real = field % 4 === 1;
    for (const lift of [1, -1] as const) {
      const first = series([[1], []], 1, field, lift);
      const second = series([[], [1]], 1, field, lift);
      expect(first.reference.primary.map((t) => t.partition)).toEqual([[3], [9, 1]]);
      let scalar = i.mul(2);
      if (!real) {
        scalar = CyclotomicNumber.of(-2);
      }
      expect(first.coefficient.toCanonical(4)).toEqual(
        new Polynomial([scalar], 2.5).toCanonical(4),
      );
      expect(first.trace(first.reference).difference).toEqual(first.coefficient);
      expect(second.trace(first.reference).difference).toEqual(zero);
      expect(first.trace({ ...first.reference, lift: 1 }).difference).toEqual(
        first.coefficient.scale(lift),
      );
      const row = series([[3], []], 2, field, lift);
      expect(row.reference.primary.map((t) => t.partition)).toEqual([
        [21, 5, 1],
        [7, 3],
      ]);
      expect(row.ordinary.symbol).toEqual(symbol([[3], []], 2));
      let third = i.mul(4);
      if (!real) {
        third = CyclotomicNumber.of(4);
      }
      expect(row.trace(row.reference).difference.toCanonical(4)).toEqual(
        new Polynomial([third], 11.5).toCanonical(4),
      );
      expect(row.trace({ ...row.reference, spinor: -1 }).difference).toEqual(
        row.coefficient.scale(-1),
      );
      expect(series([[2], [1]], 2, field).trace(row.reference).difference).toEqual(zero);
    }
  }
});

it('averages supplied marked higher-rank ratios before recovering the ordered pair', () => {
  const row = series([[1], [1]], 1, 3);
  const point: api.QuadraticSpinSeriesPoint = {
    primary: [
      { eigenvalue: 1, partition: [3, 2, 2], signs: [1] },
      { eigenvalue: -1, partition: [5, 2, 2, 1], signs: [-1, -1] },
    ],
    spinor: -1,
    lift: 1,
    // Synthetic cycle coordinates isolate the signed two-colour Fourier transform.
    localRatio([x, y]: api.Bipartition) {
      if (x.length === 2) {
        return new Polynomial([3]);
      }
      if (y.length === 2) {
        return new Polynomial([-1]);
      }
      throw new Error('Zero character entries must not request local ratios');
    },
  };
  const trace = row.trace(point);
  expect(trace.terms).toHaveLength(2);
  expect(trace.difference).toEqual(new Polynomial([i.mul(2)], 3));
  expect(row.values(point)).toEqual([new Polynomial([i], 3), new Polynomial([i.mul(-1)], 3)]);
  const { localRatio, ...unmarked } = point;
  void localRatio;
  expect(() => row.trace(unmarked)).toThrow(/ratio/i);
  expect(
    row.trace({ ...point, primary: [{ eigenvalue: 1, partition: [17], signs: [1] }] }).difference,
  ).toEqual(zero);
});

it('checks signs, positive lengths, higher odd defect and the scope of the return', () => {
  const seed = symbol(empty).rows;
  expect(() => api.quadraticSpinInduction(seed, [{ length: 1, sign: 0 as 1 }])).toThrow(/sign/i);
  expect(() => api.quadraticSpinInduction(seed, [{ length: 0, sign: 1 }])).toThrow(/length/i);
  for (const label of [
    symbol([[1], []], 0).rows,
    ClassicalSymbol.fromBipartition([[2], []], 2).rows,
  ]) {
    expect(() => api.quadraticSpinInduction(label, [])).toThrow(/defect/);
  }
  expect(() => series(empty, 1, 3)).toThrow(/cuspidal/i);
  expect(() =>
    api.quadraticSpinSeries(5, { symbol: symbol([[1], []]).rows, multiplier: new Rational(1, 2) }),
  ).toThrow(/nonsquare/);
});
