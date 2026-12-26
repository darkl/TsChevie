import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { requiredFixture } from './fixtures/FixtureIO.ts';

const { Rational, ClassicalSymbol, CyclotomicHalfPolynomial: Polynomial, q } = api;
type Sign = 1 | -1;

function row(
  field: number,
  rank: number = 2,
  maximumTerms: number = 1000,
): api.QuadraticSpinSeries {
  return api.quadraticSpinSeries(field, {
    multiplier: new Rational(1, field - 1),
    symbol: ClassicalSymbol.fromBipartition([[rank], []], 3).rows,
    maximumTerms,
  });
}

const seed: readonly api.SignedSpinFixed[] = [
  { eigenvalue: 1, partition: [3], signs: [1] },
  { eigenvalue: -1, partition: [5, 1], signs: [-1, -1] },
];

function free(
  field: number,
  degree: number,
  sign: Sign,
  partition: readonly number[],
  k: number = 1,
): api.SignedSpinFree {
  return { degree, sign, partition, phase: new Rational(k, field ** degree - sign) };
}

// Over a regular four-chain two equal one-cycles have four ordered scalar
// positions. The single two-cycle has two. On GU₄ the reversal sign is −1.
it('evaluates the actual linear and unitary permutations on repeated free scalars', () => {
  for (const sign of [1, -1] as const) {
    const r = row(9);
    const seen: string[] = [];
    const point: api.QuadraticSpinSeriesPoint = {
      lift: 1,
      spinor: 1,
      primary: [...seed, free(9, 1, sign, [4])],
      transportTuple({ cycles, primaries }: api.QuadraticSpinTuple): Sign {
        expect(primaries.every((p) => p.primary === 2 && p.size === 1 && p.degree === 1)).toBe(
          true,
        );
        seen.push(JSON.stringify([cycles, primaries.map((p) => p.phase.toString())]));
        return 1;
      },
    };
    const trace = r.trace(point);
    expect(new Set(seen).size).toBe(6);
    expect(seen.length).toBe(6);
    for (const {
      cycles: [x, y],
      normalized,
    } of trace.terms) {
      let k = 0;
      if (x[0] === 2) {
        k = 2 * sign;
      } else if ((sign === 1 && x.length === 2) || (sign === -1 && y.length === 2)) {
        k = 4 * sign;
      }
      expect(normalized).toEqual(r.coefficient.scale(k));
    }
    expect(trace.difference).toEqual(r.coefficient.scale(sign));
    expect(r.trace({ ...point, lift: -1 }).difference).toEqual(r.coefficient.scale(-sign));
  }
});

it('keeps the quadratic scalar on a full degree-two orbit and both inverse positions', () => {
  for (const field of [3, 5, 9]) {
    const r = row(field);
    for (const sign of [1, -1] as const) {
      for (const k of [1, -1]) {
        const block = free(field, 2, sign, [2], k);
        const trace = r.trace({ primary: [block, ...seed], spinor: 1, lift: 1, transport: 1 });
        const terms = trace.terms.filter((t) => !t.normalized.isZero);
        let expected: api.Bipartition = [[2], []];
        if (sign === -1) {
          expected = [[], [2]];
        }
        expect(terms.map((t) => t.cycles)).toEqual([expected]);
        expect(terms[0].normalized).toEqual(r.coefficient.scale(4));
      }
    }
  }
  const r = row(5);
  const block = free(5, 2, 1, [2], 2);
  expect(
    r.trace({ primary: [...seed, block], spinor: -1, lift: 1, transport: 1 }).difference,
  ).toEqual(r.coefficient);
});

it('keeps one rational transport per labelled tuple, with no extra lift or component divisor', () => {
  const r = row(7);
  const x: api.QuadraticSpinSeriesPoint = {
    primary: [
      { eigenvalue: 1, partition: [7], signs: [1] },
      { eigenvalue: -1, partition: [9, 1], signs: [-1, -1] },
    ],
    lift: 1,
    spinor: 1,
    transportTuple({ primaries }: api.QuadraticSpinTuple): Sign {
      if (primaries[0].block === 0) {
        return 1;
      }
      return -1;
    },
  };
  expect(r.trace(x).terms.every((t) => t.normalized.isZero)).toBe(true);
  const y: api.QuadraticSpinSeriesPoint = { primary: x.primary, spinor: 1, lift: 1, transport: 1 };
  expect(r.trace(y).difference).toEqual(r.coefficient.scale(-1));
  expect(() => row(7, 2, 5).trace(x)).toThrow(/maximumTerms/);
  expect(() => r.trace({ ...x, transportTuple: () => 0 as Sign })).toThrow(/transport/i);
});

it('rejects missing completion data only for surviving flag families with distinct models', () => {
  const r = row(5);
  const marked: api.QuadraticSpinSeriesPoint = {
    primary: [{ eigenvalue: 1, partition: [7, 2, 2], signs: [1] }, seed[1]],
    spinor: 1,
    lift: 1,
    transport: 1,
  };
  expect(() => r.trace(marked)).toThrow(/complet/i);
  const completed: number[] = [];
  const trace = r.trace({
    ...marked,
    complete(flag: api.QuadraticSpinFlag): Sign {
      expect(flag.primary).toBe(0);
      expect(flag.index).toBe(2);
      expect(flag.residual.partition).toEqual([3]);
      expect(flag.columns).toHaveLength(2);
      completed.push(requiredFixture(flag.columns[0].first.find((c) => c.selected === 1)).length);
      return 1;
    },
  });
  expect(completed.sort()).toEqual([2, 7]);
  const unit = requiredFixture(trace.terms.find((t) => t.cycles[0].length === 2));
  expect(unit.normalized).toEqual(r.coefficient.mul(q.pow(2).mul(q.add(1))).scale(2));
  expect(() => r.trace({ ...marked, complete: () => 0 as Sign })).toThrow(/complet/i);
  const off = {
    ...marked,
    primary: [
      seed[0],
      { eigenvalue: -1 as const, partition: [7, 3, 2, 2], signs: [-1, -1] as const },
    ],
  };
  expect(r.trace(off).difference).toEqual(new Polynomial([]));
});

it('uses the same semisimple reference when only T_d is enlarged, including a common rescaling', () => {
  const r = row(3);
  const negative: api.SignedSpinFixed = {
    eigenvalue: -1,
    partition: [5, 2, 2, 2, 2, 1],
    signs: [-1, -1],
  };
  const primary = [seed[0], negative];
  const base = r.trace({ primary, lift: 1, spinor: 1, transport: 1 });
  expect(base.difference.isZero).toBe(false);
  const marks: number[] = [];
  const transport: api.QuadraticSpinSeriesPoint = {
    primary: [
      { ...negative, signs: [1, 1] },
      { ...seed[0], signs: [-1] },
    ],
    spinor: 1,
    lift: 1,
    complete({ primary, index, columns, residual }: api.QuadraticSpinFlag): Sign {
      marks.push(primary);
      expect(index).toBe(3);
      expect(columns.every((c) => c.primary === primary)).toBe(true);
      expect(residual.signs).toEqual([1, 1]);
      return -1;
    },
  };
  expect(r.trace(transport).difference).toEqual(base.difference.scale(-1));
  expect(marks).toEqual([0]);
  expect(r.trace({ ...transport, spinor: -1 }).difference).toEqual(base.difference);
  expect(r.trace({ ...transport, lift: -1 }).difference).toEqual(base.difference);
});
