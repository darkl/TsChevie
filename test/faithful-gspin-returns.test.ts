import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';

const {
  faithfulGSpinCharacterExpression: expression,
  generalSpinCharacter,
  rootdatum,
  q,
  Rational,
  RationalLaurentPolynomial,
  CyclotomicHalfPolynomial: Polynomial,
  symbolicElement,
} = api;

const positive = { kind: 'odd-orthogonal', stratum: 'semisimple-cycles', cycles: [] } as const;
const even = {
  kind: 'even-orthogonal',
  stratum: 'semisimple-cycles',
  cycles: [],
  orientation: 'unique',
} as const;
const pure = { factors: [], multiplierCharacter: 'm' } as const;
const special = [[0, 2], [1]] as const;
const split = [[1], [0]] as const;
const twisted = [[0, 1], []] as const;
const linear = { degree: 1, sign: 1, partition: [1], character: 'a' } as const;
const unitary = { ...linear, sign: -1, character: 'b' } as const;
const x = symbolicElement('x', { fieldDegree: 1 });
const z = symbolicElement('z', { fieldDegree: 2, norm: api.symbolicConstant(1) });
const scalar = symbolicElement('t', { fieldDegree: 2 });
const half = new Rational(1, 2);
const orders = ['+', '-'] as const;
const options = (fieldSize: number) => ({ fieldSize, eigenvalues: {}, character: [1] });

it('keeps the three Julia Green coefficients of the shifted B4 row at formal q', () => {
  const cases = readFixture(
    'classical-bc.json',
    new URL('./fixtures/oracles/classical-bc.json', import.meta.url),
  ).cases;
  const oracle = requiredFixture(
    cases.find((c) => c.family === 'pso' && c.dimension === 9 && c.fieldSize === 'symbolic'),
  );
  const column = '531(11,2)';
  function green(index: number): api.LaurentPolynomial {
    const entries = requiredFixture(oracle.green[index][oracle.columnNames.indexOf(column)]);
    let result = q.mul(0);
    for (const [power, real, imaginary] of entries) {
      expect(imaginary).toBe('0');
      result = result.add(q.pow(Number(power)).mul(BigInt(real)));
    }
    return result;
  }
  const expected = new RationalLaurentPolynomial(green(11).sub(green(19)).add(green(20).mul(2)), 4);
  const vector = { ...positive, plusOne: { rank: 4, unipotentLabel: column } };
  const row = expression(rootdatum('so', 9), { ...pure, symbol: special }, { vector, lift: 1 });
  expect(row.terms).toHaveLength(1);
  expect(expected.equals(row.terms[0].coefficient)).toBe(true);
  expect(expected.equals(new RationalLaurentPolynomial(q.pow(4).sub(q.pow(2)), 2))).toBe(true);
  expect(row.terms[0].theta.powers).toEqual([]);
  // CTblLib 2.O9(3), degree-1310400 pair on lift 119.
  const value = row.specialize(options(3));
  expect(value.splits).toBe(true);
  expect(value.degree).toBe(2n * 1310400n);
  expect(value.value.toBigInt()).toBe(36n);
  for (const fieldSize of [3, 5, 9, 25]) {
    const actual = generalSpinCharacter(fieldSize, {
      kind: 'faithful',
      symbol: special,
      factors: [],
      multiplier: new Rational(1, fieldSize - 1),
    });
    const point = {
      primary: [{ eigenvalue: 1, partition: [5, 3, 1], signs: [-1, 1, -1] }],
      column: { plusOne: column },
      lift: -1,
    } as const;
    expect(row.polynomialValue(options(fieldSize)).scale(-1)).toEqual(actual.values(point)[0]);
  }
});

it('separates S+ and S− over a negative staircase and keeps the q mod 4 volume phase', () => {
  const fixed = { rank: 2, form: 'split', unipotentLabel: '2,2(11)' } as const;
  const vector = { ...even, minusOne: fixed };
  for (const [i, constituent] of orders.entries()) {
    const row = expression(
      rootdatum('so', 4),
      { ...pure, symbol: split, constituent },
      { vector, lift: 1 },
    );
    expect(new RationalLaurentPolynomial(q.pow(2).sub(1), 2).equals(row.degree)).toBe(true);
    for (const fieldSize of [3, 5, 7, 9, 27]) {
      const eta = (-1) ** ((fieldSize - 1) / 2);
      const two = (1 - 2 * Number(fieldSize % 8 === 3 || fieldSize % 8 === 5)) as 1 | -1;
      const expected = Polynomial.of(q.mul(1 - 2 * i).sub(1)).scale(half.mul(eta));
      const specialized = row.specialize(options(fieldSize));
      expect(specialized.polynomial).toEqual(expected);
      const actual = generalSpinCharacter(fieldSize, {
        kind: 'faithful',
        symbol: split,
        factors: [],
        multiplier: new Rational(1, fieldSize - 1),
      });
      expect(
        actual.values({
          primary: [{ eigenvalue: -1, partition: [3, 1], signs: [two, two] }],
          lift: 1,
        })[i],
      ).toEqual(expected);
    }
  }
});

it('retains the CTblLib degree-224 pair sums and the order-four slot in nonsplit D3', () => {
  const vector = {
    ...even,
    plusOne: { rank: 3, form: 'nonsplit', unipotentLabel: '4(11)' },
  } as const;
  for (const [index, constituent] of orders.entries()) {
    const row = expression(
      rootdatum('so-', 6),
      { ...pure, symbol: twisted, constituent, factors: [linear] },
      { vector, lift: 1 },
    );
    const result = row.specialize({ ...options(3), character: [1, 1] });
    expect(result.degree).toBe(448n);
    expect(result.splits).toBe(true);
    expect(result.value.toBigInt()).toBe([-2n, 1n][index]);
  }
});

it('resolves both height-two congruences on the marked D8 reference columns', () => {
  for (const [group, form, symbol, sign] of [
    [
      rootdatum('so', 16),
      'split',
      [
        [2, 3],
        [0, 1],
      ],
      1,
    ],
    [rootdatum('so-', 16), 'nonsplit', [[1, 2, 3], [0]], -1],
  ] as const) {
    const label = '7531(11,11,11)';
    const vector = { ...even, plusOne: { rank: 8, form, unipotentLabel: label } };
    const row = expression(group, { ...pure, symbol, constituent: '+' }, { vector, lift: 1 });
    const rule = row.terms.find((t) => t.theta.sourceSign?.height === 2)?.theta.sourceSign;
    expect(rule?.modulus).toBe(4n);
    expect(rule?.leading.equals(q.pow(10))).toBe(true);
    const expected = Polynomial.of(q.pow(6).sub(q.pow(10))).scale(new Rational(sign, 4));
    for (const fieldSize of [3, 5, 9]) {
      const result = row.specialize(options(fieldSize));
      expect(result.polynomial).toEqual(expected);
      expect(result.splits).toBe(sign === 1);
      const reference = api.orthogonalReturnSum(fieldSize, { symbol }).unipotent(label);
      expect(result.polynomial.scale(2)).toEqual(reference.total.add(reference.graph));
    }
  }
}, 30000);

// With one linear and one unitary line, the signs of the two torus
// generators cancel in the spinor norm. The residual staircase sees
// all cycles landing on it, including cycles from the other factors.
it('pairs the exceptional symbol with both auxiliary returns before taking a norm twist', () => {
  const cycles = [
    { length: 1, sign: 1, element: x, multiplicity: 1 },
    { length: 1, sign: -1, element: z, multiplicity: 1 },
  ] as const;
  const label = { ...pure, factors: [linear, unitary], normCharacter: 'nu' };
  const b = expression(
    rootdatum('so', 13),
    { ...label, symbol: special },
    {
      vector: { ...positive, cycles, plusOne: { rank: 4, unipotentLabel: '531(11,2)' } },
      scalar,
      lift: -1,
    },
  );
  // The unitary line reverses the Witt sign of the quadratic return.
  const pairs = (
    [
      [rootdatum('so-', 8), split, 'split', 1],
      [rootdatum('so', 8), twisted, 'nonsplit', -1],
    ] as const
  ).map(([group, symbol, form, delta]) => {
    const vector = { ...even, cycles, plusOne: { rank: 2, form, unipotentLabel: '2,2(11)' } };
    const rows = orders.map((constituent) =>
      expression(group, { ...label, symbol, constituent }, { vector, scalar, lift: 1 }),
    );
    return { symbol, delta, rows };
  });
  expect(b.terms).toHaveLength(4);
  for (const fieldSize of [5, 7, 9]) {
    const mu = new Rational(1, fieldSize - 1);
    const gamma = new Rational(1, fieldSize + 1);
    const input = { fieldSize, eigenvalues: { x: mu, z: gamma, t: mu }, character: [1, 0, 1, 2] };
    const parameters = {
      kind: 'faithful',
      multiplier: mu,
      twist: 2,
      factors: [
        { ...linear, phase: mu },
        { ...unitary, phase: mu.div(fieldSize + 1) },
      ],
    } as const;
    const primaries = [
      { ...linear, phase: mu },
      { ...unitary, phase: gamma },
    ];
    const expectedB = generalSpinCharacter(fieldSize, { ...parameters, symbol: special }).values({
      primary: [{ eigenvalue: 1, partition: [5, 3, 1], signs: [-1, 1, -1] }, ...primaries],
      column: { plusOne: '531(11,2)' },
      scalar: mu,
      lift: -1,
    });
    const two = (1 - 2 * Number(fieldSize % 8 === 3 || fieldSize % 8 === 5)) as 1 | -1;
    expect(expectedB[0].isZero).toBe(false);
    expect([b.polynomialValue(input)]).toEqual(expectedB);
    for (const { symbol, delta, rows } of pairs) {
      const expectedD = generalSpinCharacter(fieldSize, { ...parameters, symbol }).values({
        primary: [
          { eigenvalue: 1, partition: [3, 1], signs: [two, (delta * two) as 1 | -1] },
          ...primaries,
        ],
        scalar: mu,
        lift: 1,
      });
      expect(expectedD[0]).not.toEqual(expectedD[1]);
      expect(rows.map((row) => row.polynomialValue(input))).toEqual(expectedD);
    }
  }
});

// For b=1/(q²+1), q b−F(b)=0 and q F(b)+b=1. The two D
// orientations therefore have opposite signs on the same scalar t.
it('transports the alternating logarithms on a negative doubled cycle in the two proper frames', () => {
  const y = symbolicElement('y', {
    fieldDegree: 4,
    norm: api.symbolicConstant(1),
    normToDegree: 2,
  });
  const cycles = [{ length: 2, sign: -1, element: y, multiplicity: 1 }] as const;
  const parameters = { ...pure, symbol: twisted, constituent: '+' } as const;
  const rows = (['even', 'odd'] as const).map((orientation) =>
    expression(rootdatum('so-', 4), parameters, {
      vector: { ...even, orientation, cycles },
      scalar,
      lift: 1,
    }),
  );
  const b = expression(
    rootdatum('so', 5),
    { ...pure, symbol: [[1], []] },
    {
      vector: { ...positive, plusOne: { rank: 0 }, cycles },
      scalar,
      lift: 1,
    },
  );
  expect(
    rows[0].terms[0].theta.powers[0].exponent.equals(new RationalLaurentPolynomial(q, 2)),
  ).toBe(true);
  for (const fieldSize of [3, 5, 9]) {
    const order = 2 * (fieldSize - 1);
    const t = new Rational(1, order);
    const phase = new Rational(1, fieldSize ** 2 + 1);
    const input = { ...options(fieldSize), eigenvalues: { t, y: phase } };
    const expected = new Polynomial([1]).scale(api.CyclotomicNumber.rootOfUnity(order));
    expect(rows.map((r) => r.polynomialValue(input))).toEqual([expected.scale(-1), expected]);
    expect(b.polynomialValue(input).isZero).toBe(true);
  }
});

it('gives the identity index of the quadratic return and two repeated unitary primaries at rank fourteen', () => {
  const first = { ...unitary, partition: [2, 1] };
  const second = { ...first, character: 'd' };
  const row = expression(
    rootdatum('so', 29),
    { ...pure, symbol: [[4], []], factors: [first, second] },
    { vector: { ...positive, plusOne: { rank: 14 } }, lift: 1 },
  );
  let numerator = q.pow(2).mul(q.sub(1).pow(2));
  for (let i = 1; i <= 14; i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }
  let denominator = q.add(1).mul(q.pow(2).sub(1)).mul(q.pow(3).add(1)).pow(2);
  for (let i = 1; i <= 4; i++) {
    denominator = denominator.mul(q.pow(4 * i).sub(1));
  }
  const expected = numerator.divExact(denominator);
  expect(row.degree.equals(expected)).toBe(true);
  expect(row.terms).toHaveLength(1);
  expect(row.terms[0].coefficient.equals(expected)).toBe(true);
  expect(row.polynomialValue({ ...options(7), character: [0, 4, 1] })).toEqual(
    Polynomial.of(expected),
  );
});

it('validates the return rank, symbol defect, Witt sign and independent order marks', () => {
  const group = rootdatum('so', 4);
  const point = { vector: { ...even, plusOne: { rank: 2, form: 'split' } }, lift: 1 } as const;
  expect(() => expression(group, { ...pure, symbol: split }, point)).toThrow(/constituent/);
  expect(() => expression(group, { ...pure, symbol: twisted, constituent: '-' }, point)).toThrow(
    /Witt/,
  );
  expect(() => expression(group, { ...pure, symbol: [[1], []] }, point)).toThrow(/defect/);
  expect(() => expression(group, { ...pure, symbol: [[1], [1]] }, point)).toThrow(/rank/);
  expect(() =>
    expression(group, { ...pure, symbol: split, constituent: '+', factors: [linear] }, point),
  ).toThrow(/rank/);
  const vector = { ...even, plusOne: { rank: 4, form: 'split' } } as const;
  const fixed = { ...pure, symbol: [[1], [1]] } as const;
  const equal = expression(rootdatum('so', 8), fixed, { vector, lift: 1 });
  const reference = generalSpinCharacter(5, {
    kind: 'faithful',
    multiplier: new Rational(1, 4),
    ...fixed,
  });
  expect(reference.rowCount).toBe(1);
  expect(equal.polynomialValue(options(5))).toEqual(
    reference.values({
      primary: [{ eigenvalue: 1, partition: Array<number>(8).fill(1), signs: [1] }],
      lift: 1,
    })[0],
  );
  expect(() =>
    expression(rootdatum('so', 8), { ...fixed, constituent: '-' }, { vector, lift: 1 }),
  ).toThrow(/constituent/);
});
