import { expect, it } from 'vitest';
import {
  ClassicalSymbol,
  CyclotomicHalfPolynomial as Polynomial,
  CyclotomicNumber,
  Rational,
  quadraticSpinCharacter,
  type DominoSpinClass,
  type QuadraticSpinCharacter,
  type QuadraticSpinParameter,
  type SymbolRows,
} from '../src/index.js';

const i = CyclotomicNumber.rootOfUnity(4);
const trivial: SymbolRows = [[1], []];
const steinberg: SymbolRows = [[0, 1], [1]];
const zero = new Polynomial([]);

function label(q: number, symbol: SymbolRows): QuadraticSpinParameter {
  return {
    dimension: 4 * new ClassicalSymbol(symbol).rank + 1,
    multiplier: new Rational(1, q - 1),
    symbol,
    blocks: [],
  };
}

function pure(q: number, symbol: SymbolRows): QuadraticSpinCharacter {
  return quadraticSpinCharacter(q, label(q, symbol));
}

function positive(partition: readonly number[]): DominoSpinClass {
  return {
    primary: [{ eigenvalue: 1, partition, signs: [1] }],
    spinor: 1,
    lift: 1,
    complete: () => ({ spinor: 1 }),
  };
}

function exact(value: Polynomial): ReturnType<Polynomial['toCanonical']> {
  return value.toCanonical(4);
}

// The two normalized local rows on 221 are q(q+1) and −q(q−1).
// The diagonal B₁ sign must be evaluated before squaring the return.
it('orders the two principal labels over q² and retains the pinned Gauss product', () => {
  for (const [q, scale] of [
    [3, i],
    [5, 1],
    [7, i],
    [9, 1],
    [25, -1],
  ] as const) {
    const first = pure(q, trivial);
    const last = pure(q, steinberg);
    const regular = positive([5]);
    const point = positive([2, 2, 1]);
    const gauss = new Polynomial([scale], 0.5);
    expect(first.rankSign).toBe(-1);
    expect(first.coveringSign).toBe(-1);
    expect(exact(first.gaussProduct)).toEqual(exact(gauss.scale(-1)));
    expect(exact(first.trace(regular).difference)).toEqual(exact(gauss));
    expect(exact(last.trace(regular).difference)).toEqual(exact(zero));
    expect(exact(first.trace(point).difference)).toEqual(exact(gauss.shift(1)));
    expect(exact(last.trace(point).difference)).toEqual(exact(gauss.shift(2)));
    expect(first.trace(point).column(first.trace(regular)).toCanonical(1)).toEqual([[4, ['1']]]);
    const other = quadraticSpinCharacter(q, { ...label(q, trivial), additiveScaleProduct: -1 });
    for (const trace of [
      first.trace({ ...point, spinor: -1 }),
      first.trace({ ...point, lift: -1 }),
      other.trace(point),
    ]) {
      expect(exact(trace.difference)).toEqual(exact(gauss.shift(1).scale(-1)));
    }
  }
});

it('uses the quadratic scalar of the exchanged spaces on both signed cycles', () => {
  const point: DominoSpinClass = {
    ...positive([1]),
    primary: [
      { eigenvalue: 1, partition: [1], signs: [1] },
      { eigenvalue: -1, partition: [2, 2], signs: [] },
    ],
    complete: () => ({ spinor: 1, family: 1 }),
    transport: ({ opposite }) => {
      if (opposite) {
        return { sign: 1, negativeFamily: -1 };
      }
      return { sign: 1, negativeFamily: 1 };
    },
  };
  for (const [q, factor] of [
    [3, i.neg()],
    [5, 1],
    [7, i.neg()],
    [9, 1],
    [25, -1],
  ] as const) {
    const first = pure(q, trivial);
    const last = pure(q, steinberg);
    for (const { cycles } of first.twists) {
      expect(cycles).toHaveLength(1);
      const [cycle] = cycles;
      expect(cycle.weight).toBe(BigInt(cycle.sign * q - 1) / 2n);
    }
    // On −1 the two quadratic characters give η(−1) and −η(−1).
    // The family on the opposite lift is disjoint.
    const expected = new Polynomial([factor], 0.5);
    expect(exact(first.trace(point).difference)).toEqual(exact(expected));
    expect(exact(last.trace(point).difference)).toEqual(exact(expected.shift(1)));
    const opposite: DominoSpinClass = { ...point, complete: () => ({ spinor: 1, family: -1 }) };
    expect(exact(first.trace(opposite).difference)).toEqual(exact(expected.scale(-1)));
  }
});

it('reads the same rational class and covering lift once for the ordinary and signed terms', () => {
  const row = pure(9, trivial);
  const model = positive([5]);
  let projections = 0;
  let lifts = 0;
  const point: DominoSpinClass = {
    ...model,
    get primary(): DominoSpinClass['primary'] {
      projections++;
      return model.primary;
    },
    get lift(): DominoSpinClass['lift'] {
      lifts++;
      return -1;
    },
  };

  const [a, b] = row.values(point, '5');
  expect(a.add(b)).toEqual(row.ordinary.unipotent('5', -1));
  expect(a.add(b.scale(-1))).toEqual(row.trace(model).difference.scale(-1));
  expect([projections, lifts]).toEqual([1, 1]);
});

it('assigns a mixed linear primary to either the symplectic or the free slot', () => {
  const parameter = {
    ...label(7, trivial),
    dimension: 9,
    blocks: [{ degree: 1, sign: 1, phase: new Rational(1, 4), partition: [1] }],
  } as const;
  const point: DominoSpinClass = {
    ...positive([5]),
    primary: [
      { eigenvalue: 1, partition: [5], signs: [1] },
      { degree: 1, sign: 1, phase: new Rational(1, 3), partition: [2] },
    ],
    transport: () => ({ sign: 1 }),
  };
  // The two inverse free scalars give ζ₃^5+ζ₃^−5 = −1 on
  // the type A slot and 2 on a positive symplectic cycle.
  const first = quadraticSpinCharacter(7, parameter);
  const last = quadraticSpinCharacter(7, { ...parameter, symbol: steinberg });
  expect(first.rankSign).toBe(1);
  expect(exact(first.trace(point).difference)).toEqual(exact(zero));
  expect(exact(last.trace(point).difference)).toEqual(exact(new Polynomial([-1], 1)));
  // Both local ordinary factors are regular. The two-cycle on
  // the symplectic return gives 2/2, and the type A two-cycle
  // contributes −1 for the trivial label and 0 for Steinberg.
  const column = { plusOne: '5' };
  expect(first.values(point, column)).toEqual([zero, zero]);
  const [a, b] = last.values(point, column);
  expect(a.scale(2).toCanonical(1)).toEqual([
    [0, ['1']],
    [2, ['-1']],
  ]);
  expect(b.scale(2).toCanonical(1)).toEqual([
    [0, ['1']],
    [2, ['1']],
  ]);
  expect(exact(last.trace({ ...point, lift: -1 }).difference)).toEqual(
    exact(new Polynomial([1], 1)),
  );
});

it('keeps actual free returns and the unsquared diagonal cycle in higher rank', () => {
  const row = quadraticSpinCharacter(7n, {
    dimension: 29,
    multiplier: new Rational(1, 6),
    symbol: [[0, 2], [1]],
    blocks: [
      { degree: 1, sign: 1, phase: new Rational(1, 4), partition: [2, 1] },
      { degree: 1, sign: -1, phase: new Rational(1, 48), partition: [1, 1] },
    ],
  });
  expect(row.bipartition).toEqual([[1], [1]]);
  expect(row.rankSign).toBe(-1);
  expect(row.twists).toHaveLength(8);
  for (const { exceptional, coefficient, returns, cycles } of row.twists) {
    const [a, b] = returns;
    // Reflection character ±2 on the two scalar classes, zero elsewhere.
    const sign = exceptional[0].length - exceptional[1].length;
    expect(Math.abs(sign)).toBe(2);
    const first = new Rational(1, 3);
    let weight = first.mul(sign).div(16);
    if (a.length === 1) {
      weight = weight.neg();
    }
    if (b.length === 1) {
      weight = weight.neg();
    }
    expect(coefficient).toEqual(weight);
    for (const cycle of cycles) {
      const { degree, block, weight } = cycle;
      if (block === null) {
        expect(weight).toBe(BigInt(7 * cycle.sign - 1) / 2n);
      } else if (block === 0) {
        expect(weight).toBe((5n * (7n ** BigInt(degree) - 1n)) / 6n);
      } else {
        expect(weight).toBe((3n * ((-7n) ** BigInt(degree) - 1n)) / 8n);
      }
    }
  }
});

it('normalizes symbol shifts and enforces the defect, multiplier and spectrum hypotheses', () => {
  const input = label(5, trivial);
  const shifted = pure(5, [[0], [0, 2]]);
  expect(shifted.symbol.rows).toEqual(trivial);
  expect(shifted.twists).toEqual(pure(5, trivial).twists);
  expect(() => pure(5, [[0, 1, 2], []])).toThrow(/defect one/);
  expect(() => pure(5, [[0], []])).toThrow(/positive rank/);
  expect(() => pure(4, trivial)).toThrow(/odd field/);
  expect(() => quadraticSpinCharacter(5, { ...input, dimension: 8 })).toThrow(/4m/);
  expect(() => quadraticSpinCharacter(5, { ...input, dimension: 9 })).toThrow(/fill/);
  expect(() => quadraticSpinCharacter(5, { ...input, multiplier: new Rational(1, 2) })).toThrow(
    /nonsquare/,
  );
  expect(() => quadraticSpinCharacter(5, { ...input, multiplier: new Rational(1, 6) })).toThrow(
    /rational/,
  );
  expect(() => quadraticSpinCharacter(5, { ...input, maximumTerms: 1 }).twists).toThrow(
    /maximumTerms/,
  );
  for (const phase of [new Rational(1, 8), new Rational(3, 8)]) {
    expect(() =>
      quadraticSpinCharacter(5, {
        ...input,
        dimension: 9,
        blocks: [{ degree: 1, sign: 1, phase, partition: [1] }],
      }),
    ).toThrow(/±μ/);
  }
});
