import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { readFixture, requiredFixture } from '../fixtures/FixtureIO.ts';

const { q, evenOrthogonalOuterSpringerData, rootdatum, LaurentPolynomial } = a;
const one = q.pow(0);
const split = 'split',
  nonsplit = 'nonsplit';
type Form = typeof split | typeof nonsplit;
function V(length: number, form: Form = split): a.OrthogonalOuterSummand {
  return { kind: 'cyclic', length, form };
}
function W(length: number, form: Form = split): a.OrthogonalOuterSummand {
  return { kind: 'paired', length, form };
}
function parameter(...fixed: a.OrthogonalOuterSummand[]): a.EvenFieldOrthogonalOuterClass {
  return { kind: 'even-field', cycles: [], fixed };
}

// §6. V(2) + W(5) has b=4 and principal symbols (0,5)/(4) and
// (0,4)/(5). Certify the two columns independently of the production
// symbol, signed-character and factorization code, in the stored Julia
// W(B5) table. If G=X Y X^t, then X^t G^{-1} X is block diagonal.
// Thus each column is orthogonal to b<4 in the t_w-weighted pairing.
// With prescribed b=4 part this characterizes it by positivity.
function fiveColumns() {
  const fixture = readFixture(
    'hecke-type-b-characters.json',
    new URL('../fixtures/oracles/hecke-type-b-characters.json', import.meta.url),
  );
  const table = requiredFixture(fixture.cases.find((x) => x.name === 'B5-unequal'));
  const row = (label: string): readonly bigint[] =>
    requiredFixture(table.groupValues[table.rowLabels.indexOf(label)]).map(BigInt);
  const coefficients = ['5.', '4.1', '3.2', '2.3', '1.4'].map(row);
  const top = row('.5');
  const columns = table.columnBipartitions.map(([positive, negative], i) => {
    const torus: a.Bipartition = [positive, negative];
    const trivial = new LaurentPolynomial(coefficients.map((values) => values[i]));
    const sign = q.pow(4).mul(top[i]);
    let weight = one.mul(BigInt(table.classSizes[i]));
    for (const j of positive) {
      weight = weight.mul(q.pow(j).sub(1));
    }
    for (const j of negative) {
      weight = weight.mul(q.pow(j).add(1));
    }
    return { torus, trivial, sign, weight };
  });
  // The smaller dimensions 0,1,2,3 in the step-four symbols.
  for (const label of ['5.', '4.1', '41.', '3.2', '32.', '2.3', '31.1']) {
    const values = row(label);
    for (const key of ['trivial', 'sign'] as const) {
      const sum = columns.reduce(
        (total, c, i) => total.add(c[key].mul(c.weight).mul(values[i])),
        new LaurentPolynomial([]),
      );
      expect(sum.isZero).toBe(true);
    }
  }
  return columns;
}

it('checks every signed torus on V(2) + W(5) with the cyclic bit first, in both forms', () => {
  const columns = fiveColumns();
  expect(columns).toHaveLength(36);
  for (const [form, input] of [
    [split, rootdatum('so', 12)],
    [nonsplit, rootdatum('so-', 12)],
  ] as const) {
    const data = evenOrthogonalOuterSpringerData(input);
    expect(data.form).toBe(form);
    for (const [c5, sign, totals] of [
      [split, 1, [227n, 2357n]],
      [nonsplit, -1, [195n, 1845n]],
    ] as const) {
      let c2: Form = split;
      if (form !== c5) {
        c2 = nonsplit;
      }
      const label = parameter(W(5, c5), V(2, c2));
      const point = data.classInfo(label);
      expect(point.componentCoordinates).toEqual([sign < 0]);
      expect(point.parameter.fixed).toEqual(label.fixed);
      for (const entry of columns) {
        const expected = entry.trivial.add(entry.sign.mul(sign));
        expect(data.greenValue(entry.torus, label).equals(expected)).toBe(true);
      }
      // Independent matrix flag counts and the raw negative cycle from
      // CTblLib O12±(2).2, §6. The ordinary sign at a symmetry is −1.
      const flags = data.greenValue([[1, 1, 1, 1, 1], []], label);
      expect([2, 4].map((x) => flags.evaluate(x).toBigInt())).toEqual(totals);
      expect(
        data
          .greenValue([[], [5]], label)
          .evaluate(2)
          .toBigInt(),
      ).toBe(1n - 16n * BigInt(sign));
    }
  }
});

it('translates all cyclic summands before dropping the last bit, including marked and repeated ones', () => {
  const input = rootdatum('so-', 18);
  const data = evenOrthogonalOuterSpringerData(input);
  expect(data.coset).toBe(input);
  // 2,6,10 are three distinct clusters. Toggling all three generators
  // sends b=100,010,001,111 to a=011,101,110,000 respectively.
  for (const [component, marks] of [
    [1, [nonsplit, split, split]],
    [2, [split, nonsplit, split]],
    [3, [split, split, nonsplit]],
    [0, [nonsplit, nonsplit, nonsplit]],
  ] as const) {
    const point = data.classInfo(parameter(V(2, marks[0]), V(6, marks[1]), V(10, marks[2])));
    expect(point.componentClass).toBe(component);
  }
  const smaller = evenOrthogonalOuterSpringerData(rootdatum('so-', 10));
  expect(smaller.classInfo(parameter(V(2), V(2, nonsplit), V(6))).componentClass).toBe(1);
  expect(smaller.classInfo(parameter(V(2), V(2), V(6, nonsplit))).componentClass).toBe(0);
  expect(() => smaller.classInfo(parameter(V(2), V(2), V(6)))).toThrow(/Witt/);
});

it('returns actual nonsplit representatives and canonical symmetry and regular shorthands', () => {
  for (const input of [
    rootdatum('u', 1),
    rootdatum('so-', 4),
    rootdatum('so-', 12),
    rootdatum('so-', 20),
  ]) {
    const data = evenOrthogonalOuterSpringerData(input);
    for (const point of data.rationalClasses) {
      const { fixed } = point.parameter;
      if (typeof fixed === 'string') {
        throw new Error('Expected explicit summands');
      }
      expect(fixed.filter((b) => b.form === nonsplit).length % 2).toBe(1);
      expect(data.classInfo(point.parameter)).toBe(point);
    }
    for (const fixed of ['reflection', 'regular'] as const) {
      expect(data.classInfo({ kind: 'even-field', fixed, cycles: [] }).componentClass).toBe(0);
    }
  }
  for (const input of [rootdatum('gl', 1), rootdatum('u', 1)]) {
    const data = evenOrthogonalOuterSpringerData(input);
    expect(
      data.greenValue([[], []], { kind: 'even-field', fixed: 'regular', cycles: [] }).equals(1),
    ).toBe(true);
  }
});
