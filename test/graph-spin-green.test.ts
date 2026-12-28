import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';

function positive(partition: readonly number[]): api.GraphSpinPoint {
  const signs = partition.filter((i) => i % 2 !== 0).map(() => 1 as const);
  return { primary: [{ eigenvalue: 1, partition, signs }], spinor: 1 };
}

// Ratios to the regular column remove the external convention on each
// relative torus. This checks all cycle coefficients, including the
// component-system degree two at (7,5,3,1), on both central characters.
it('recovers the two faithful Julia Green systems on every signed cycle of B₂, B₃ and B₄', () => {
  const { cases } = readFixture(
    'spin-values.json',
    new URL('./fixtures/oracles/spin-values.json', import.meta.url),
  );
  const sizes = [5, 10, 20];
  for (const [rank, partition, name, regular] of [
    [2, [3, 2, 2, 1], '3221(1)', '71(1)'],
    [3, [3, 2, 2, 2, 2, 1], '322221(1)', '(11,1)(1)'],
    [4, [7, 5, 3, 1], '7531(1)', '(15,1)(1)'],
  ] as const) {
    const c = requiredFixture(
      cases.find((t) => t.family === 'spin' && t.dimension === 4 * rank && t.fieldBranch === 3),
    );
    // Check the absolute split flag coefficient before taking twist
    // ratios. Julia's identity cycle has the same column-independent
    // monomial at the regular point on either faithful system.
    const signs = partition.filter((j) => j % 2 === 1).map(() => 1 as const);
    const flags = api.spinSplitFlagValues({ partition, signs, qMod8: 3 });
    for (const sign of [-1, 1]) {
      const suffix = ':B' + rank + ':' + Array<number>(rank).fill(1).join(',') + '|';
      const green = requiredFixture(
        c.green[c.greenRowNames.indexOf('spin[' + sign + ']' + suffix)],
      );
      const unit = polynomial(api, requiredFixture(green[c.columnNames.indexOf(regular)]));
      const expected = polynomial(api, requiredFixture(green[c.columnNames.indexOf(name)]));
      for (const end of [flags.positive, flags.negative]) {
        expect(end.mul(unit).toCanonical(8)).toEqual(expected.toCanonical(8));
      }
    }
    let total = 0;
    for (const symbol of [
      [[rank], [0]],
      [[0, rank], []],
    ] as const) {
      const row = api.graphSpinCharacter(3, { symbol });
      const anchor = row.even(positive([4 * rank - 1, 1]));
      const point = row.even(positive(partition));
      for (const term of anchor.terms) {
        const [pos, neg] = term.cycles;
        const suffix = ':B' + rank + ':' + pos.join(',') + '|' + neg.join(',');
        const value =
          point.terms.find((t) => JSON.stringify(t.cycles) === JSON.stringify(term.cycles))
            ?.induction ?? new api.CyclotomicHalfPolynomial([]);
        for (const sign of [-1, 1]) {
          const green = requiredFixture(
            c.green[c.greenRowNames.indexOf('spin[' + sign + ']' + suffix)],
          );
          const a = polynomial(api, requiredFixture(green[c.columnNames.indexOf(regular)]));
          const b = polynomial(api, requiredFixture(green[c.columnNames.indexOf(name)]));
          expect(a.isZero).toBe(false);
          expect(value.mul(a).toCanonical(8)).toEqual(term.induction.mul(b).toCanonical(8));
        }
        total++;
      }
    }
    expect(total).toBe(sizes[rank - 2]);
  }
}, 20000);

it('retains both scalar positions, both end orientations and the actual conjugator signs', () => {
  const r = api.graphSpinCharacter(7, { symbol: [[2], [0]] });
  const point: api.GraphSpinPoint = {
    primary: [
      { eigenvalue: 1, partition: [3, 1], signs: [1, 1] },
      { eigenvalue: -1, partition: [3, 1], signs: [1, 1] },
    ],
    spinor: 1,
    complete: () => ({ spinor: 1, family: 1 }),
  };
  const positions = new Set<string>();
  const direct = r.even({
    ...point,
    transportTuple(pos: api.GraphSpinPosition): api.PairedSpinTransport {
      positions.add([pos.end, pos.opposite].join(':'));
      return { sign: 1, positiveFamily: 1, negativeFamily: 1 };
    },
  });
  expect(positions).toEqual(new Set(['1:true', '1:false', '-1:true', '-1:false']));
  expect(direct.terms.length).toBe(2);
  const reversed = r.even({
    ...point,
    transportTuple(pos: api.GraphSpinPosition): api.PairedSpinTransport {
      let sign: 1 | -1 = 1;
      if (pos.opposite) {
        sign = -1;
      }
      return { sign, positiveFamily: 1, negativeFamily: 1 };
    },
  });
  expect(reversed.terms).toHaveLength(0);
  expect(() => r.even(point)).toThrow(/transport/i);
  expect(() => r.even({ ...point, transport: 1 })).toThrow(/family/);
  expect(
    r.even({
      ...point,
      primary: [point.primary[0], { eigenvalue: -1, partition: [3, 1], signs: [-1, -1] }],
    }).terms,
  ).toHaveLength(0);
});
