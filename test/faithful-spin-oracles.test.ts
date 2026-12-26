import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import type { CyclotomicTerms } from './fixtures/FixtureTypes.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';
import { halfSpinGroup } from './fixtures/verify-half-spin-values.ts';

interface PrincipalOracle {
  readonly greenRowNames: readonly string[];
  readonly green: readonly (readonly CyclotomicTerms[])[];
  readonly columnNames: readonly string[];
}

// Connected Weyl averages from the six examples in faithful-uniform.md.
// The integer weights below are sizes of conjugacy classes of S_2, S_3,
// S_5 and S_3 x S_3, collected only after the ambient row labels are fixed.
function verifyAverage(
  row: api.FaithfulSpinCharacter,
  oracle: PrincipalOracle,
  denominator: number,
  weights: Readonly<Record<string, number>>,
): void {
  expect(row.kind).toBe('individual');
  expect(row.constituentDegree.toJSON()).toEqual(
    row.unipotent.values[0].toRationalPolynomial().toJSON(),
  );
  expect(row.orbitNorm.toString()).toBe('1');
  expect(row.unipotent.columnNames).toEqual(oracle.columnNames);
  const indices = Object.entries(weights).map(([name, weight]) => {
    const index = oracle.greenRowNames.indexOf(name);
    expect(index, name).toBeGreaterThanOrEqual(0);
    return { index, weight };
  });
  for (const [i, value] of row.unipotent.values.entries()) {
    let expected = new api.CyclotomicHalfPolynomial([]);
    for (const { index, weight } of indices) {
      expected = expected.add(polynomial(api, oracle.green[index][i]).scale(weight));
    }
    expect(value.scale(denominator).toCanonical(4), oracle.columnNames[i]).toEqual(
      expected.toCanonical(4),
    );
  }
}

function product(length: number, step: number = 1): api.LaurentPolynomial {
  let result = api.LaurentPolynomial.of(1);
  for (let i = 1; i <= length; i++) {
    result = result.mul(api.q.pow(step * i).sub(1));
  }
  return result;
}

// CTblLib 1.3.9, selected by the iterated cube map. The comparison
// uses multisets and leaves ambiguous individual columns unordered.
function verifyOrdinary(row: api.FaithfulSpinCharacter, values: readonly number[]): void {
  const expected = values.map(BigInt).sort();
  const actual = row.unipotent.values.map((p) => p.evaluate(3).toBigInt()).sort();
  expect(actual).toEqual(expected);
}

function firstExample(rank: number): api.FaithfulSpinCharacter {
  const logarithm = Array.from({ length: rank }, (_, i) => new api.Rational(-1, i === 0 ? 8 : 4));
  let group: api.RootDatum | api.RootDatumCoset = api.rootdatum('spin', 2 * rank + 1);
  if (rank === 4) {
    group = api.rootdatum('spin-', 8);
  }
  const row = api.faithfulSpinCharacter(group, 3, { logarithm });
  let top = api.q.pow(2 * rank).sub(1);
  if (rank === 4) {
    top = api.q.pow(rank).add(1);
  }
  const degree = product(rank - 1, 2)
    .mul(top)
    .divExact(product(rank - 1).mul(api.q.add(1)));
  expect(row.unipotent.values[0].toRationalPolynomial().toJSON()).toEqual(degree.toJSON());
  return row;
}

it('recovers the ordinary covering rows in 2.U4(2) and 2.O7(3) from the Spin B principal Green oracles', () => {
  const { cases } = readFixture(
    'spin-b-values.json',
    new URL('./fixtures/oracles/spin-b-values.json', import.meta.url),
  );
  const b2 = firstExample(2);
  verifyAverage(b2, cases[0], 1, { 'B2:1|1': -1 });
  verifyOrdinary(b2, [80, 8, 8, 2, -4, -1, -1]);
  const b3 = firstExample(3);
  verifyAverage(b3, cases[1], 2, { 'B3:1,1|1': -1, 'B3:2|1': -1 });
  verifyOrdinary(b3, [7280, 314, 80, 8, -37, -37, -10, 8, 2, -4, -1, -1]);
  const column = b3.unipotent.values.findIndex((x) => x.evaluate(3).toBigInt() === 314n);
  expect(
    (3n ** 9n * product(3, 2).evaluate(3).toBigInt()) /
      b3.unipotent.classSizes[column].evaluate(3).toBigInt(),
  ).toBe(1259712n);
}, 30000);

it('recovers the 2.O8-(3) covering row and the odd-rank split D5 average', () => {
  const { cases } = readFixture(
    'spin-values.json',
    new URL('./fixtures/oracles/spin-values.json', import.meta.url),
  );
  const d4 = firstExample(4);
  verifyAverage(d4, cases[5], 6, { '2D4:1,1,1|1': 1, '2D4:2,1|1': 3, '2D4:3|1': 2 });
  verifyOrdinary(d4, [22960, 1090, 280, 280, 37, 37, 10, 64, 10, 10, 1, 1, 1, 1]);
  const d5 = api.faithfulSpinCharacter(api.rootdatum('spin', 10), 3, {
    logarithm: Array<api.Rational>(5).fill(new api.Rational(-1, 4)),
  });
  verifyAverage(d5, cases[8], 120, {
    'D5:1,1,1,1,1|': 1,
    'D5:2,1,1,1|': 10,
    'D5:2,2,1|': 15,
    'D5:3,1,1|': 20,
    'D5:3,2|': 20,
    'D5:4,1|': 30,
    'D5:5|': 24,
  });
  expect(d5.unipotent.values[0].toRationalPolynomial().toJSON()).toEqual(
    product(4, 2).mul(api.q.pow(5).sub(1)).divExact(product(5)).toJSON(),
  );
}, 30000);

it('checks every D6 column on both marked half-spin lattices against the stored principal oracles', () => {
  const { cases } = readFixture(
    'half-spin-values.json',
    new URL('./fixtures/oracles/half-spin-values.json', import.meta.url),
  );
  for (const oracle of [cases[2], cases[3]]) {
    const logarithm = [2 * oracle.orientation - 1, -1, -1, 3, 3, 3].map(
      (x) => new api.Rational(x, 8),
    );
    const row = api.faithfulSpinCharacter(halfSpinGroup(api, oracle), 5, { logarithm });
    verifyAverage(row, oracle, 36, {
      'D6:1,1,1,1,1,1|': 1,
      'D6:2,1,1,1,1|': 6,
      'D6:3,1,1,1|': 4,
      'D6:2,2,1,1|': 9,
      'D6:3,2,1|': 12,
      'D6:3,3|': 4,
    });
    const degree = product(5, 2).mul(api.q.pow(6).sub(1)).divExact(product(3).pow(2));
    expect(row.unipotent.values[0].toRationalPolynomial().toJSON()).toEqual(degree.toJSON());
    const i = row.unipotent.columnNames.indexOf('51111111');
    expect(row.unipotent.values[i].toRationalPolynomial().coefficients.map(String)).toEqual(
      [1, 2, 4, 8, 9, 10, 11, 8, 6, 4, 1].map(String),
    );
  }
}, 30000);
