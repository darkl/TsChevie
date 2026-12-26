import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';

const { cases } = readFixture(
  'spin-b-values.json',
  new URL('./fixtures/oracles/spin-b-values.json', import.meta.url),
);
const zero = new api.CyclotomicHalfPolynomial([]);
const i = api.CyclotomicNumber.rootOfUnity(4);
type Oracle = (typeof cases)[number];

function principal(rank: number): Oracle {
  return requiredFixture(
    cases.find((c) => c.rank === rank && c.fieldBranch === 3 && c.characteristic === 0),
  );
}

function pure(partition: readonly number[]): api.DominoSpinCharacter {
  return api.dominoSpinCharacter(3, {
    dimension: 2 * partition.reduce((s, k) => s + k, 0) + 1,
    multiplier: new api.Rational(0),
    blocks: [],
    exceptional: { phase: new api.Rational(1, 4), partition },
  });
}

function green(oracle: Oracle, name: string, column: number): api.CyclotomicHalfPolynomial {
  const row = requiredFixture(oracle.green[oracle.greenRowNames.indexOf(name)]);
  return polynomial(api, row[column]);
}

function positive(partition: readonly number[]): api.DominoSpinClass {
  return {
    primary: [{ eigenvalue: 1, partition, signs: [1] }],
    lift: 1,
    spinor: 1,
    complete: () => ({ spinor: 1 }),
  };
}

// In GU_m a permutation gives a positive torus cycle at every even
// length and a negative one at every odd length. The S₂ and S₃
// coefficients include the ordinary Ennola and rank signs.
it('uses the actual unitary returns in the ordinary pair sum on every Julia column', () => {
  for (const [partition, denominator, weights] of [
    [[2], 2, { 'B2:|1,1': -1, 'B2:2|': -1 }],
    [[1, 1], 2, { 'B2:|1,1': 1, 'B2:2|': -1 }],
    [[3], 6, { 'B3:|1,1,1': 1, 'B3:2|1': 3, 'B3:|3': 2 }],
    [[1, 1, 1], 6, { 'B3:|1,1,1': -1, 'B3:2|1': 3, 'B3:|3': -2 }],
  ] as const) {
    const row = pure(partition);
    const oracle = principal((row.dimension - 1) / 2);
    const sum = row.ordinary.unipotent;
    expect(sum.columnNames).toEqual(oracle.columnNames);
    for (const [j, value] of sum.values.entries()) {
      let expected = zero;
      for (const [name, weight] of Object.entries(weights)) {
        expected = expected.add(green(oracle, name, j).scale(weight));
      }
      expect(value.scale(denominator).toCanonical(4)).toEqual(expected.toCanonical(4));
    }
  }
});

// The Julia spin[-1] Green rows have common regular value q^(ceil(n/2)/2).
// With the absolute trace character at 3 the ratios ε_C c_a to this
// value are i, −1 and −1 in ranks two, three and four respectively.
it('recovers each signed Green column before the Fourier average', () => {
  for (const [rank, partition, scalar] of [
    [2, [2, 2, 1], i],
    [3, [3, 2, 2], -1],
    [4, [2, 2, 2, 2, 1], -1],
  ] as const) {
    const row = pure([rank]);
    const oracle = principal(rank);
    for (const shape of [partition, [row.dimension]]) {
      const trace = row.trace(positive(shape));
      const column = oracle.columnNames.indexOf(shape.join('') + '(1)');
      expect(column).toBeGreaterThanOrEqual(0);
      const relative = Math.floor(rank / 2);
      const prefix = 'spin[-1]:B' + relative + ':';
      expect(trace.terms).toHaveLength(
        oracle.greenRowNames.filter((x) => x.startsWith(prefix)).length,
      );
      for (const { twist, semisimple } of trace.terms) {
        const name = prefix + twist.exceptional.map((parts) => parts.join(',')).join('|');
        expect(semisimple.toCanonical(4), name).toEqual(
          green(oracle, name, column).scale(scalar).toCanonical(4),
        );
      }
    }
  }
});

// The W₂ rows, read in the raw two-runner order of (19.1). The
// columns are ++, +−, −−, the positive and the negative transposition.
it('distinguishes the five ordered Spin₉ differences on the determinant support', () => {
  const oracle = principal(4);
  const index = oracle.columnNames.indexOf('22221(1)');
  const columns = ['1,1|', '1|1', '|1,1', '2|', '|2'].map((name) =>
    green(oracle, 'spin[-1]:B2:' + name, index),
  );
  const sizes = [1, 2, 1, 2, 2];
  for (const [partition, characters] of [
    [[4], [1, 1, 1, 1, 1]],
    [
      [3, 1],
      [1, -1, 1, 1, -1],
    ],
    [
      [2, 2],
      [2, 0, -2, 0, 0],
    ],
    [
      [2, 1, 1],
      [1, 1, 1, -1, -1],
    ],
    [
      [1, 1, 1, 1],
      [1, -1, 1, -1, 1],
    ],
  ] as const) {
    const expected = columns.reduce((s, p, j) => s.add(p.scale(-sizes[j] * characters[j])), zero);
    const point = positive([2, 2, 2, 2, 1]);
    const row = pure(partition);
    const [a, b] = row.values(point, '22221(1)');
    expect(a.add(b.scale(-1)).scale(8).toCanonical(1)).toEqual(expected.toCanonical(1));
  }
});
