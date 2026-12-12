import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { RootDatum, RootDatumCoset } from '../../src/index.js';

// Fulman–Guralnick, arXiv:0902.2238, Theorem 3.16 (1)–(2).
// In ascending powers of q, each row gives the + and − totals.
// With A = prod_i 1/((1+t^(2i))^2 (1-q t^(2i))) and
// B = prod_i (1+t^(2i-1))^4/(1-q t^(2i)), the sum is [t^(2n)](3A+B)/2.
// Their difference is [t^n] 2 prod_i 1/((1+t^i)(1-q t^(2i))).
export const evenJordanTotals = [
  [
    [-1, 1],
    [1, 1],
  ],
  [
    [5, 2, 1],
    [5, 0, 1],
  ],
  [
    [7, 5, 1, 1],
    [9, 7, 1, 1],
  ],
  [
    [25, 15, 8, 1, 1],
    [23, 13, 6, 1, 1],
  ],
  [
    [39, 36, 14, 7, 1, 1],
    [41, 40, 16, 7, 1, 1],
  ],
  [
    [86, 80, 46, 17, 7, 1, 1],
    [84, 76, 44, 15, 7, 1, 1],
  ],
] as const;

export function evenVectorDatum(
  api: FixtureAPI,
  rank: number,
  split: boolean,
): RootDatum | RootDatumCoset {
  if (rank === 1) {
    if (split) {
      return api.rootdatum('gl', 1);
    }
    return api.rootdatum('u', 1);
  }
  if (split) {
    return api.rootdatum('so', 2 * rank);
  }
  return api.rootdatum('so-', 2 * rank);
}

/** Sum in Q[q] before selecting a field or a torus. */
export function verifyEvenJordanTotals(api: FixtureAPI, rank: number): void {
  for (const [index, split] of [true, false].entries()) {
    const group = evenVectorDatum(api, rank, split);
    for (const scope of ['all', 'semisimple'] as const) {
      const catalog = api.evenOrthogonalClassTypes(group, { scope });
      const sum = Array.from({ length: rank + 1 }, () => new api.Rational(0));
      const names = new Set<string>();
      for (const info of catalog.classTypes) {
        assert(!names.has(info.name));
        names.add(info.name);
        if (scope === 'semisimple') {
          assert(info.isSemisimple);
        }
        const count = info.classMultiplicity;
        assert(count.valuation >= 0 && count.degree <= rank);
        for (let power = 0; power <= rank; power++) {
          sum[power] = sum[power].add(count.coefficient(power));
        }
      }
      let expected: readonly number[] = evenJordanTotals[rank - 1][index];
      if (scope === 'semisimple' && rank >= 2) {
        // For monic trace polynomials of degree n>=2 the values at +2 and
        // −2 are independent. Away from both, orientations double half the
        // choices. A common zero permits two pairs of Witt signs.
        expected = [...Array<number>(rank - 2).fill(0), 1, 0, 1];
      }
      assert.deepEqual(
        sum.map(String),
        expected.map(String),
        scope + ' rank ' + rank + ' ' + catalog.form,
      );
    }
  }
}

// Remove both orthogonal partition factors in the proof of Theorem 3.16.
// For neither ±1, take [t^4] of prod_i (1-t^i)^2/(1-q t^i)
// plus or minus prod_i (1-t^(2i))^2/((1+t^i)(1-q t^(2i))).
// For two four-spaces, O4+ has four orbits, one very even, and O4− has
// three, all with odd parts. Only the very-even pair contributes twice.
const strata = [
  { split: true, free: [1, -1, 0, -1, 1], atThree: 52n, counts: [17, 0, 0, 9] },
  { split: false, free: [1, 1, -2, -1, 1], atThree: 40n, counts: [0, 12, 12, 0] },
] as const;

/** Check the Witt signs and multiplicities independently of the aggregate totals. */
export function verifyEvenJordanStrata(api: FixtureAPI): void {
  for (const fixture of strata) {
    const group = evenVectorDatum(api, 4, fixture.split);
    const catalog = api.evenOrthogonalClassTypes(group, { scope: 'all' });
    const free = Array.from({ length: 5 }, () => new api.Rational(0));
    const counts = [0, 0, 0, 0];
    for (const info of catalog.classTypes) {
      const { plusOne, minusOne } = info;
      if (plusOne === undefined && minusOne === undefined) {
        for (let i = 0; i < free.length; i++) {
          free[i] = free[i].add(info.classMultiplicity.coefficient(i));
        }
      }
      if (plusOne?.rank === 2 && minusOne?.rank === 2) {
        const index =
          2 * Number(plusOne.form === 'nonsplit') + Number(minusOne.form === 'nonsplit');
        assert.deepEqual(info.classMultiplicity.toJSON(), { valuation: 0, coefficients: ['1'] });
        counts[index]++;
      }
    }
    assert.deepEqual(free.map(String), fixture.free.map(String));
    assert.deepEqual(counts, fixture.counts);
    const available = [...catalog.specialize(3)].filter(
      (c) => c.plusOne === undefined && c.minusOne === undefined,
    );
    assert.equal(
      available.reduce((sum, c) => sum + c.classMultiplicity, 0n),
      fixture.atThree,
    );
  }
}

/** Each connected SO4 has two orientations of (2,2). SO8 flips the two together. */
export function verifyEvenJordanLabels(api: FixtureAPI): void {
  const catalog = api.evenOrthogonalClassTypes(api.rootdatum('so', 8), { scope: 'all' });
  const block = { rank: 2, form: 'split', unipotentLabel: '11,2' } as const;
  const other = { ...block, unipotentLabel: '2,11' };
  const same = catalog.classInfo({ primary: [], plusOne: block, minusOne: block });
  const opposite = catalog.classInfo({ primary: [], plusOne: block, minusOne: other });
  assert.equal(same.profile.orientation, 'even');
  assert.equal(opposite.profile.orientation, 'odd');
  assert.notEqual(same.name, opposite.name);
  assert.equal(same.orthogonalName, opposite.orthogonalName);
  assert.deepEqual(same.connectedLabels, [
    { plusOne: '11,2', minusOne: '11,2' },
    { plusOne: '2,11', minusOne: '2,11' },
  ]);
  assert.deepEqual(opposite.connectedLabels, [
    { plusOne: '11,2', minusOne: '2,11' },
    { plusOne: '2,11', minusOne: '11,2' },
  ]);
  for (const info of [same, opposite]) {
    assert.equal(info.componentGroupOrder, 2n);
    assert.equal(info.componentStabilizerOrder, 1n);
    assert.deepEqual(info.plusOne?.partition, [2, 2]);
    assert.deepEqual(info.minusOne?.partition, [2, 2]);
    for (const pair of info.connectedLabels) {
      const alternate = catalog.classInfo({
        primary: [],
        plusOne: { ...block, unipotentLabel: pair.plusOne! },
        minusOne: { ...block, unipotentLabel: pair.minusOne! },
      });
      assert.equal(alternate.name, info.name);
    }
  }
}
