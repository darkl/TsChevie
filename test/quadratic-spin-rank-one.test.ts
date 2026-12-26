import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';

const { Rational, ClassicalSymbol, CyclotomicHalfPolynomial: Polynomial, q } = api;
const zero = new Polynomial([]);
type Sign = 1 | -1;
type Pair = readonly [api.QuadraticSpinSeries, api.QuadraticSpinSeries];

function pair(field: number, height: number = 2): Pair {
  function row(p: api.Bipartition): api.QuadraticSpinSeries {
    return api.quadraticSpinSeries(field, {
      symbol: ClassicalSymbol.fromBipartition(p, 2 * height + 1).rows,
      multiplier: new Rational(1, field - 1),
    });
  }
  return [row([[1], []]), row([[], [1]])];
}

function marked(
  plus: readonly number[],
  minus: readonly number[],
  transport: Sign,
): api.QuadraticSpinSeriesPoint {
  return {
    primary: [
      { eigenvalue: 1, partition: plus, signs: plus.filter((n) => n % 2 === 1).map(() => 1) },
      { eigenvalue: -1, partition: minus, signs: minus.filter((n) => n % 2 === 1).map(() => -1) },
    ],
    spinor: 1,
    lift: 1,
    transport,
  };
}

function columns(
  rows: Pair,
  point: api.QuadraticSpinSeriesPoint,
): readonly [api.CyclotomicHalfPolynomial, api.CyclotomicHalfPolynomial] {
  const a = rows[0].trace(point).difference;
  const b = rows[1].trace(point).difference;
  return [a.add(b), a.add(b.scale(-1))];
}

// Independent Julia series, projected to each of the two faithful systems.
// The ratios cancel each system's common choice of local reference.
it('checks the height-two (7,3) series against both B₁ Green pairs in Spin₁₄', () => {
  const { cases } = readFixture(
    'spin-values.json',
    new URL('./fixtures/oracles/spin-values.json', import.meta.url),
  );
  const checked: number[] = [];
  for (const field of [3, 9]) {
    const graph = field === 3;
    const oracle = requiredFixture(
      cases.find(
        (c) => c.dimension === 14 && c.fieldBranch === field && (c.frobenius[0][1] === 1) === graph,
      ),
    );
    const rows = pair(field);
    const upper = columns(rows, marked([9, 5, 1], [11, 3], 1));
    const lower = columns(rows, marked([9, 5, 1], [7, 3, 2, 2], 1));
    for (const system of ['i', '-i']) {
      for (const [k, type] of ['1|', '|1'].entries()) {
        const index = oracle.greenRowNames.indexOf('spin[' + system + ']:B1:' + type);
        const values = requiredFixture(oracle.green[index]);
        const a = polynomial(api, requiredFixture(values[oracle.columnNames.indexOf('(11,3)(1)')]));
        const b = polynomial(api, requiredFixture(values[oracle.columnNames.indexOf('7322(1)')]));
        expect(a.isZero).toBe(false);
        expect(upper[k].isZero).toBe(false);
        expect(upper[k].mul(b).toCanonical(4)).toEqual(lower[k].mul(a).toCanonical(4));
        checked.push(field);
      }
    }
  }
  expect(checked).toEqual([3, 3, 3, 3, 9, 9, 9, 9]);
});

// Section 24.7. Clear the two centralizer denominators symbolically with
// D = |C₀|² q²(q²−1). Each vector class contributes both covering lifts,
// cancelling the 1/2 in the scalar product of the cycle columns.
it('gives half Gram 2I on the complete relative rank-one support at height two', () => {
  const d = q.pow(22).mul(q.pow(2).sub(1)).mul(16);
  const upper = q.pow(2).sub(1).mul(2);
  for (const field of [5, 7, 9]) {
    const rows = pair(field);
    const points: [api.QuadraticSpinSeriesPoint, api.LaurentPolynomial][] = [
      [rows[0].reference, upper],
      [marked([9, 5, 1], [11, 3], 1), upper],
      [marked([9, 5, 2, 2, 1], [7, 3], 1), q.pow(0).shift(-10).mul(2)],
      [marked([9, 5, 1], [7, 3, 2, 2], 1), q.pow(0).shift(-8).mul(2)],
    ];
    for (const sign of [1, -1] as const) {
      const base = marked([9, 5, 1], [7, 3], 1);
      const free: api.SignedSpinFree = {
        degree: 1,
        sign,
        phase: new Rational(1, field - sign),
        partition: [2],
      };
      // Twice the number of inverse pairs is q−3 or q−1.
      const weight = q.mul(q.add(sign)).mul(q.sub(2 + sign));
      points.push([{ ...base, primary: [...base.primary, free] }, weight]);
    }
    const terms = points.map(([point, weight]) => ({ values: columns(rows, point), weight }));
    for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 2; b++) {
        let entry = zero;
        for (const { values, weight } of terms) {
          const x = values[b];
          const conjugate = new Polynomial(
            x.coefficients.map((c) => c.conjugate()),
            x.valuation,
          );
          entry = entry.add(values[a].mul(conjugate).mul(weight));
        }
        expect(entry.toCanonical(1)).toEqual(
          Polynomial.of(d.mul(4 * Number(a === b))).toCanonical(1),
        );
      }
    }
  }
});

it('keeps the scalar on the negative space and the common frame sign for the two columns', () => {
  for (const field of [3, 5, 7, 9, 25, 27]) {
    const rows = pair(field);
    const scalar = rows[0].coefficient;
    const point = marked([9, 5, 1], [7, 3, 2, 2], 1);
    const theta = (-1) ** ((field - 1) / 2);
    expect(rows[0].trace(point).difference).toEqual(scalar.mul(q.pow(4)).scale(theta));
    expect(rows[1].trace(point).difference).toEqual(scalar.mul(q.pow(5)).scale(theta));
    const plus = marked([9, 5, 2, 2, 1], [7, 3], -1);
    expect(rows[0].trace(plus).difference).toEqual(scalar.mul(q.pow(5)).scale(-1));
    expect(rows[1].trace(plus).difference).toEqual(scalar.mul(q.pow(6)).scale(-1));
    expect(rows[1].trace({ ...plus, lift: -1 }).difference).toEqual(scalar.mul(q.pow(6)));
    expect(rows[0].trace({ ...plus, spinor: -1 }).difference).toEqual(scalar.mul(q.pow(5)));
    const { transport, ...incomplete } = plus;
    void transport;
    expect(() => rows[0].trace(incomplete)).toThrow(/transport/i);
    expect(rows[0].trace(marked([9, 5, 1], [9, 5], 1)).difference).toEqual(zero);
    expect(rows[1].trace(marked([9, 5, 1], [9, 5], 1)).difference).toEqual(zero);
  }
});

it('counts both free positions once and retains the actual scalar on a linear or dual return', () => {
  const rows = pair(9, 1);
  const base = marked([3], [5, 1], 1);
  for (const sign of [1, -1] as const) {
    for (const k of [1, 2]) {
      const block: api.SignedSpinFree = {
        degree: 1,
        sign,
        phase: new Rational(k, 9 - sign),
        partition: [2],
      };
      const point = { ...base, primary: [...base.primary, block] };
      // At h=1 the reference scalar is −1, even on the dual return.
      const weight = (-1) ** (k + (9 - sign) / 2);
      const first = rows[0].coefficient.scale(weight);
      expect(rows[0].trace(point).difference).toEqual(first);
      expect(rows[1].trace(point).difference).toEqual(first.scale(sign));
      const bad = { ...block, partition: [1, 1] };
      expect(rows[0].trace({ ...base, primary: [...base.primary, bad] }).difference).toEqual(zero);
    }
  }
});
