import { expect, it } from 'vitest';
import * as api from '../src/index.js';
const {
  generalSpinCharacter,
  orthogonalSpinReturn,
  CyclotomicNumber,
  Rational,
  CyclotomicHalfPolynomial,
} = api;
const one = new CyclotomicHalfPolynomial([1]);
const zero = new Rational(0);
const regular = {
  primary: [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
} as const;
const symbol = [[0, 1], []] as const;
it('recovers the two CTblLib degree-224 pair sums before applying the norm twist', () => {
  const mu = new Rational(1, 2);
  const row = generalSpinCharacter(3, {
    kind: 'faithful',
    symbol,
    multiplier: mu,
    factors: [{ phase: mu, degree: 1, sign: 1, partition: [1] }],
  });
  const residual = orthogonalSpinReturn(3, { symbol, exceptional: [1] });
  if (residual.kind !== 'ordered') {
    throw new Error('Expected two orders');
  }
  expect(row.dimension).toBe(6);
  expect(row.splits).toBe(true);
  const values = row.values(regular);
  // The ordinary S+ convention here puts the odd sum second. Attachment
  // moves it to the first difference on the positive reference.
  expect(values).toEqual([...residual.pairSums(regular)].reverse());
  expect(values.map((v) => v.evaluate(3).toBigInt())).toEqual([-2n, 1n]);
  expect(row.values({ ...regular, scalar: mu })).toEqual(values.map((v) => v.scale(-1)));
  expect(row.values({ ...regular, scalar: mu, lift: -1 })).toEqual(values);
});

it('pairs nonsquare norms before restriction in the rank-one GL₂ model', () => {
  // GSpin₃ = GL₂. The split principal series has characters 1 and
  // determinant exponent 1. Use the diagonal lift (g,1).
  for (const q of [5, 7, 9, 27]) {
    const mu = new Rational(1, q - 1);
    const row = generalSpinCharacter(q, {
      kind: 'faithful',
      symbol: [[0], []],
      multiplier: mu,
      factors: [{ phase: mu, degree: 1, sign: 1, partition: [1] }],
    });
    const point = {
      primary: [
        { eigenvalue: 1, partition: [1], signs: [1] },
        { degree: 1, sign: 1, phase: mu, partition: [1] },
      ],
      lift: 1,
      scalar: mu.div(2),
      column: { plusOne: '1' },
    } as const;
    const root = CyclotomicNumber.rootOfUnity(q - 1);
    expect(row.splits).toBe(false);
    const conductor = 2 * (q - 1);
    const expected = one.scale(root.add(1));
    expect(row.values(point)[0].toCanonical(conductor)).toEqual(expected.toCanonical(conductor));
    expect(row.values({ ...point, lift: -1 })[0].toCanonical(conductor)).toEqual(
      expected.scale(-1).toCanonical(conductor),
    );
    expect(() => row.values({ ...point, scalar: zero })).toThrow(/spinor/);
    const twisted = generalSpinCharacter(q, {
      kind: 'faithful',
      symbol: [[0], []],
      multiplier: mu,
      factors: [{ phase: mu, degree: 1, sign: 1, partition: [1] }],
      twist: 2,
    });
    expect(twisted.values(point)[0].toCanonical(conductor)).toEqual(
      expected.scale(root.mul(root)).toCanonical(conductor),
    );
  }
});

it('inflates a vector row and twists its Clifford norm on both rational Witt forms', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    let characterIndex = 12;
    if (form === 'nonsplit') {
      characterIndex = 8;
    }
    const row = generalSpinCharacter(5, {
      kind: 'vector',
      dimension: 8,
      form,
      row: { residual: { rank: 4, form, characterIndex }, factors: [] },
      twist: 1,
    });
    let det: 1 | -1 = 1;
    if (form === 'nonsplit') {
      det = -1;
    }
    const p = {
      primary: [{ eigenvalue: 1, partition: Array<number>(8).fill(1), signs: [det] }],
      lift: 1,
      scalar: new Rational(1, 4),
    } as const;
    expect(row.values(p)).toEqual([one.scale(-1)]);
  }
});

it('adjoins a nonpaired linear orbit to a nonuniform symplectic symbol', () => {
  const q = 7;
  const sym = [[0, 1, 2], []] as const;
  const mu = new Rational(1, q - 1);
  const label = { kind: 'faithful', symbol: sym, multiplier: mu } as const;
  const row = generalSpinCharacter(q, {
    ...label,
    factors: [{ phase: zero, degree: 1, sign: 1, partition: [1] }],
  });
  const lower = api.quadraticSpinSum(q, { symbol: sym, multiplier: mu, dimension: 9, blocks: [] });
  expect(row.dimension).toBe(11);
  expect(row.splits).toBe(false);
  const p = {
    primary: [{ eigenvalue: 1, partition: Array<number>(11).fill(1), signs: [1] }],
    lift: 1,
    column: { plusOne: '11111111111' },
  } as const;
  expect(row.values(p)[0].mul(new CyclotomicHalfPolynomial([-1, 0, 1]))).toEqual(
    lower.unipotent('111111111').mul(new CyclotomicHalfPolynomial([1], 10).add(one.scale(-1))),
  );
});
