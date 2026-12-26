import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const { Rational, CyclotomicNumber, regularSpinValue, stableHalfSpinValues, halfSpinObstruction } =
  api;
const zero = new Rational(0);
const half = new Rational(1, 2);

it('detects opposite kernel obstructions on the very same volume coset', () => {
  for (const q of [3, 5, 9, 27]) {
    for (const sign of [1, -1] as const) {
      for (const degree of [1, 2, 3]) {
        const order = sign * q ** degree - 1;
        for (const volume of [0, 1] as const) {
          for (const kernel of [0, 1] as const) {
            const determinant = new Rational(kernel + volume * (degree % 2), order);
            const factor = { degree, sign, dimension: 2, determinant };
            expect(halfSpinObstruction(q, volume, [factor])).toEqual({ volume, kernel });
            expect(halfSpinObstruction(q, volume, [factor, factor])).toEqual({ volume, kernel: 0 });
          }
        }
      }
    }
  }
});

it('uses the ordinary total on CJ, the marked central torus on both coordinates and zero on its complement', () => {
  const row = api.generalSpinCharacter(3, {
    kind: 'faithful',
    multiplier: half,
    symbol: [[2], [0]],
    factors: [],
  });
  const point = {
    primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
    lift: 1,
  } as const;
  const c = { phases: [zero, half], weights: [1, 2] } as const;
  expect(regularSpinValue({ kind: 'induced', row, coset: 'outside' }).isZero).toBe(true);
  const x = regularSpinValue({ kind: 'induced', row, coset: 'inside', central: c, point });
  expect(x.toCanonical(1)).toEqual([[0, ['1']]]);
  expect(
    regularSpinValue({
      kind: 'induced',
      row,
      coset: 'inside',
      central: { ...c, phases: [half, half] },
      point,
    }),
  ).toEqual(x.scale(-1));
  expect(() =>
    regularSpinValue({
      kind: 'induced',
      row,
      coset: 'inside',
      central: { ...c, weights: [0, 1] },
      point,
    }),
  ).toThrow(/scalar/);
});

it('evaluates the common cover through the nonsplit GSO4 Hermitian model', () => {
  const expression = api.gsoCharacterExpression(
    api.rootdatum('so-', 4),
    {
      orthogonal: { factors: [], residual: { rank: 2, form: 'nonsplit', characterIndex: 0 } },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'nonsquare',
      multiplier: api.symbolicElement('mu', { fieldDegree: 1 }),
      scalarRoot: api.symbolicElement('c', { fieldDegree: 2 }),
      cycles: [],
      orientation: 'even',
      exchanged: { rank: 1, form: 'nonsplit' },
    },
  );
  const specialization = {
    fieldSize: 3,
    character: [1],
    eigenvalues: { mu: half, c: new Rational(1, 4) },
  };
  const inverse = {
    phases: [zero, new Rational(1, 4)],
    weights: [0, 1],
    frobenius: [
      [1, 0],
      [0, -1],
    ],
  } as const;
  const x = regularSpinValue({ kind: 'vector', expression, specialization, twist: inverse });
  expect(x.toCanonical(4)).toEqual([[0, ['0', '1']]]);
});

it('preserves both marked centre directions of the uniform row', () => {
  const row = api.faithfulSpinCharacter(api.rootdatum('gpin', 8), 3, {
    logarithm: [half, half, 0, 0, 0, 0],
  });
  const input = { kind: 'uniform', row, column: 0 } as const;
  const x = regularSpinValue(input);
  expect(x).toEqual(row.unipotent.values[0]);
});

it('orders the extensions of the split GSO4 multiplier on the nonlifting coset by (34.1)', () => {
  const expression = api.gsoCharacterExpression(
    api.rootdatum('so', 4),
    {
      orthogonal: { factors: [], residual: { rank: 2, form: 'split', characterIndex: 3 } },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'nonsquare',
      multiplier: api.symbolicElement('mu', { fieldDegree: 1 }),
      scalarRoot: api.symbolicElement('c', { fieldDegree: 2 }),
      cycles: [],
      orientation: 'even',
      exchanged: { rank: 1, form: 'split' },
    },
  );
  const specialization = {
    fieldSize: 3,
    character: [1],
    eigenvalues: { mu: half, c: new Rational(1, 4) },
  };
  const input = { kind: 'vector', expression, specialization } as const;
  const mark = { volume: 1, gamma: zero, square: CyclotomicNumber.of(1) } as const;
  const [a, b] = stableHalfSpinValues(input, mark);
  expect(a.toCanonical(1)).toEqual([[0, ['-1']]]);
  expect(b).toEqual(a.scale(-1));
  expect(stableHalfSpinValues(input, { ...mark, gamma: half })).toEqual([b, a]);
  expect(() => stableHalfSpinValues(input, { ...mark, gamma: new Rational(1, 4) })).toThrow(
    /square/,
  );
});
