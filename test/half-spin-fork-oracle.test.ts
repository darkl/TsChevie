import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational, halfSpinForkCharacter } = api;
type Sign = 1 | -1;

function column(
  row: api.HalfSpinForkCharacter,
  q: number,
): ReturnType<typeof api.rationalSemisimpleClasses> {
  // Natural phases 1/(2(q−1)), changing the first orientation when
  // η+n/2 is odd. The obstruction is v rather than its z translate.
  const group = row.ordinary.group;
  const coordinates = Array.from({ length: row.rank }, (_, i) => {
    if (i === row.rank - 1 || i === (row.rank / 2) % 2) {
      return new Rational(-1, q - 1);
    }
    return new Rational(0);
  });
  return api.rationalSemisimpleClasses(group, api.ss(group, coordinates), q);
}
function primary(partition: readonly number[], sign: Sign = 1, q: number = 3): api.HalfSpinPoint {
  return {
    free: [{ degree: 1, sign, phase: new Rational(1, 2 * (q - sign)), partition }],
    lift: 1,
    spinor: 1,
    transport: 1,
  };
}

// CTblLib 1.3.11 ctoorth2.tbl, O8+(3).2_1, rows 51 and 55 of degree
// 40950. The central quotient has order 9,904,359,628,800. Column
// 87 is the outer involution of centralizer |GL4(3)|. Its odd-root
// columns are determined by power maps, with two unordered pairs.
// The ninth powers of 122,123 are 87 and their cubes both give 93.
it('recovers the split nonlifting series and its odd powers up to the two external swaps', () => {
  const row = halfSpinForkCharacter(3, { partition: [1], dualLift: 1 });
  const semisimple = column(row, 3);
  expect(semisimple.classes[0].centralizerOrder).toBe(2n * 24261120n);
  expect(row.ordinary.constituentDegree.evaluate(3).toBigInt()).toBe(40950n);
  expect(row.ordinary.orbitNorm.toBigInt()).toBe(1n);
  expect(row.ordinary.constituentCount).toBe(2);
  for (const [shape, label, pair] of [
    [[1, 1, 1, 1], '1111', [520n, 520n]], // 87
    [[2, 1, 1], '211', [7n, 7n]], // 93
    [[2, 2], '22(2)', [-11n, 7n]], // 96–97
    [[3, 1], '31', [-2n, -2n]], // 100
    [[4], '4(2)', [-2n, 1n]], // 122–123
  ] as const) {
    const values = row.values(primary(shape), { semisimple, selected: 0, unipotent: label });
    expect(values.map((x) => x.evaluate(3).toBigInt()).sort((a, b) => Number(a - b))).toEqual(pair);
  }
}, 30000);

function exchanged(regular: boolean): api.HalfSpinPoint {
  let fixed: api.HalfSpinPoint['fixed'] = { partition: [2, 2], signs: [] };
  if (regular) {
    fixed = { partition: [3, 1], signs: [-1, -1] };
  }
  return {
    fixed,
    free: [],
    lift: 1,
    spinor: 1,
    transportTuple({ opposite }: api.HalfSpinPosition): Sign {
      if (opposite) {
        return -1;
      }
      return 1;
    },
    family({ opposite }: api.HalfSpinPosition): Sign {
      if (opposite) {
        return -1;
      }
      return 1;
    },
    completeMaximal({ columns }: api.PairedSpinFlag) {
      if (columns[0].second[0].direction === -1) {
        return { spinor: -1, family: -1 };
      }
      return { spinor: 1, family: 1 };
    },
  };
}

// Complete nonzero support of the difference of rows 51 and 55
// on the outer coset. In each pair the second column reverses the
// difference. Use the centralizer in the projective group once.
it('has unit nonlifting half norm across all three semisimple types at q=3', () => {
  const row = halfSpinForkCharacter(3, { partition: [1], dualLift: 1 });
  let norm = new Rational(0);
  for (const [point, c, magnitude] of [
    [exchanged(false), 12960, 30n], // 94–95
    [primary([2, 2]), 7776, 18n], // 96–97
    [exchanged(true), 648, 6n], // 98–99
    [primary([2, 2], -1), 7776, 36n], // 113–114
    [primary([4]), 108, 3n], // 122–123
    [primary([4], -1), 108, 3n], // 139–140
  ] as const) {
    const t = row.nonlifting(point);
    expect(t.column(t).evaluate(3).toBigInt()).toBe(magnitude ** 2n);
    const other = row.nonlifting({ ...point, spinor: -1 });
    expect(other.difference).toEqual(t.difference.scale(-1));
    norm = norm.add(new Rational(t.column(t).evaluate(3).toBigInt() * 2n, c));
  }
  expect(norm.toBigInt()).toBe(1n);
});

it('matches the ordinary quotient torus sum to both signed extensions in rank six', () => {
  for (const quotient of [0, 1] as const) {
    for (const [fork, dualLift] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as const) {
      const row = halfSpinForkCharacter(3, {
        partition: [1],
        exceptional: [2],
        quotient,
        dualLift,
        fork,
      });
      const sign = fork * dualLift;
      const values = row.values(primary([6]), {
        semisimple: column(row, 3),
        selected: 0,
        unipotent: '6(2)',
      });
      expect(values.map((x) => x.toCanonical(4))).toEqual(
        [1, -1].map((s) => [
          [0, [sign + '/2', '0']],
          [3, ['0', -sign * s + '/2']],
        ]),
      );
    }
  }
}, 60000);
