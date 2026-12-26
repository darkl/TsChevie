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

it('combines both transported points with an owned mixed Spin₅ column', () => {
  const half = new api.Rational(1, 2);
  for (const [q, sign, phase] of [
    [3, -1, i],
    [5, 1, -1],
    [7, -1, i],
    [9, 1, -1],
  ] as const) {
    const row = api.dominoSpinCharacter(q, {
      dimension: 5,
      multiplier: new api.Rational(0),
      blocks: [],
      exceptional: { phase: new api.Rational(1, 4), partition: [2] },
    });
    const group = row.ordinary.group;
    const mixed = api.mixedClasses(
      api.rationalSemisimpleClasses(group, api.ss(group, [0, half]), q),
    );
    const selected = requiredFixture(
      mixed.classes.find((c) => c.representative.name === '11,2(11)'),
    );
    const point: api.DominoSpinClass = {
      spinor: 1,
      lift: 1,
      complete: () => ({ spinor: 1, family: 1 }),
      primary: [
        { eigenvalue: 1, partition: [1], signs: [1] },
        { eigenvalue: -1, partition: [2, 2], signs: [] },
      ],
      transport: ({ opposite }) => {
        if (opposite) {
          return { sign: 1, negativeFamily: -1 };
        }
        return { sign: 1, negativeFamily: 1 };
      },
    };
    // The two ordinary tori give q + 2η(−1). Only the first
    // embedding of the signed source reaches the selected A₁.
    const sum = api.CyclotomicHalfPolynomial.of(api.q.add(2 * sign));
    const difference = new api.CyclotomicHalfPolynomial([phase], 1.5);
    const [a, b] = row.values(point, { mixed, selected });
    expect(a.scale(2).toCanonical(4)).toEqual(sum.add(difference).toCanonical(4));
    expect(b.scale(2).toCanonical(4)).toEqual(sum.add(difference.scale(-1)).toCanonical(4));
  }
});

// CTblLib 1.3.9, 2.U4(2), 27³ → 5. The two orderings can differ
// by a common sign. The power-map ratio and the signed column agree.
it('matches the independent determinant ordering up to a common reversal on a free spectrum', () => {
  const label = {
    dimension: 5,
    multiplier: new api.Rational(1, 2),
    blocks: [{ degree: 1, sign: -1, phase: new api.Rational(1, 8), partition: [1] }],
  } as const;
  const row = api.dominoSpinCharacter(3, label);
  const paired = api.pairedSpinCharacter(3, label);
  const regular: api.PairedSpinClass & api.DominoSpinClass = {
    ...positive([5]),
    cut: () => 1,
    transport: () => ({ sign: 1 }),
  };
  const cube: api.PairedSpinClass & api.DominoSpinClass = {
    ...regular,
    ...positive([2, 2, 1]),
    spinor: -1,
    transport: () => ({ sign: 1 }),
  };
  const u = row.trace(regular);
  const v = row.trace(cube);
  expect(row.ordinary.constituentDegree.evaluate(3).toBigInt()).toBe(20n);
  expect(u.difference.toCanonical(4)).toEqual([[1, ['0', '-1']]]);
  expect(v.difference.toCanonical(4)).toEqual(
    u.difference.mul(api.q.mul(api.q.sub(1))).toCanonical(4),
  );
  expect(v.column(u).toCanonical(1)).toEqual(
    paired.trace(cube).column(paired.trace(regular)).toCanonical(1),
  );
  expect(v.column(u).evaluate(3).toBigInt()).toBe(18n);
  const pair = row.values(cube, '221(1)');
  expect(pair[0].add(pair[1]).evaluate(3).toBigInt()).toBe(4n);
  const translated = row.values({ ...cube, lift: -1 }, '221(1)');
  expect(translated.map((p) => p.toCanonical(4))).toEqual(
    pair.map((p) => p.scale(-1).toCanonical(4)),
  );
});

it('scales the pinned difference just once and keeps the faithful unipotent sum on its lift', () => {
  // For q = 3 and μ = −1, x = 1 has x² = −μ and a split return.
  const label = {
    dimension: 5,
    multiplier: new api.Rational(1, 2),
    blocks: [],
    exceptional: { phase: new api.Rational(0), partition: [2] },
  } as const;
  const row = api.dominoSpinCharacter(3, label);
  const other = api.dominoSpinCharacter(3, { ...label, additiveScaleProduct: -1 });
  const point = positive([5]);
  const values = row.values(point, '5(1)');
  expect(row.coveringSign).toBe(-1);
  expect(values[0].scale(2).toCanonical(4)).toEqual([
    [0, ['1', '0']],
    [1, ['0', '-1']],
  ]);
  expect(values[1].scale(2).toCanonical(4)).toEqual([
    [0, ['1', '0']],
    [1, ['0', '1']],
  ]);
  expect(other.values(point, '5(1)')).toEqual([values[1], values[0]]);
  expect(row.values({ ...point, lift: -1 }, '5(1)')).toEqual(values.map((p) => p.scale(-1)));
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
it('compares both five-row Spin₉ transforms with the signed Julia Green columns', () => {
  const oracle = principal(4);
  const index = oracle.columnNames.indexOf('22221(1)');
  const columns = ['1,1|', '1|1', '|1,1', '2|', '|2'].map((name) =>
    green(oracle, 'spin[-1]:B2:' + name, index),
  );
  const sizes = [1, 2, 1, 2, 2];
  for (const [partition, characters, bipartition, absolute] of [
    [[4], [1, 1, 1, 1, 1], [[2], []], 243n],
    [[3, 1], [1, -1, 1, 1, -1], [[], [2]], 2187n],
    [[2, 2], [2, 0, -2, 0, 0], [[1], [1]], 7290n],
    [[2, 1, 1], [1, 1, 1, -1, -1], [[1, 1], []], 2187n],
    [[1, 1, 1, 1], [1, -1, 1, -1, 1], [[], [1, 1]], 19683n],
  ] as const) {
    const expected = columns.reduce((s, p, j) => s.add(p.scale(-sizes[j] * characters[j])), zero);
    const point = positive([2, 2, 2, 2, 1]);
    const row = pure(partition);
    const [a, b] = row.values(point, '22221(1)');
    expect(a.add(b.scale(-1)).scale(8).toCanonical(1)).toEqual(expected.toCanonical(1));

    // Section 20. The covering sign changes, but the scalar ε_C c_a/q
    // stays −1. CTblLib 1.3.9, 2.O9(3), columns 13 and 15 give
    // the absolute differences. Their order needs the marked frame.
    const quadratic = api.quadraticSpinCharacter(3, {
      dimension: 9,
      multiplier: new api.Rational(1, 2),
      symbol: api.ClassicalSymbol.fromBipartition(bipartition).rows,
      blocks: [],
    });
    expect(quadratic.bipartition).toEqual(bipartition);
    const { difference } = quadratic.trace(point);
    expect(difference.scale(8).toCanonical(1)).toEqual(expected.toCanonical(1));
    expect(difference.evaluate(3).toBigInt()).toBe(-absolute);
    const opposite = quadratic.trace({ ...point, spinor: -1 });
    expect(opposite.difference.evaluate(3).toBigInt()).toBe(absolute);
  }
});
