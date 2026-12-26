import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';

const {
  faithfulGSpinCharacterExpression: faithful,
  generalSpinCharacter,
  rootdatum,
  symbolicElement,
  CyclotomicHalfPolynomial,
  CyclotomicNumber,
  Rational,
  RationalLaurentPolynomial,
  q,
} = api;
const one = api.symbolicConstant(1);
const scalar = symbolicElement('t', { fieldDegree: 2 });
const x = symbolicElement('x', { fieldDegree: 1 });
const z = symbolicElement('z', { fieldDegree: 2, norm: one });
const linear = { degree: 1, sign: 1, partition: [1], character: 'k' } as const;
const unitary = { ...linear, sign: -1, character: 'l' } as const;
const odd = { kind: 'odd-orthogonal', stratum: 'semisimple-cycles', plusOne: { rank: 0 } } as const;
const plane = { ...odd, cycles: [{ length: 1, sign: 1, multiplicity: 1, element: x }] } as const;
const three = rootdatum('so', 3);
const row = { factors: [linear], multiplierCharacter: 'm', normCharacter: 'a' };
const half = new Rational(1, 2);

// GSpin3 = GL2. The principal series on diag(X,1) has weights k and m-k.
// The two signs of sqrt(X) are compensated by opposite covering marks.
it('exposes the two half-determinant phases and the independent norm twist before choosing q', () => {
  const formula = faithful(three, row, { vector: plane, scalar, lift: 1 });
  expect(formula.coveringSign).toBe(-1);
  expect(formula.degree.equals(q.add(1))).toBe(true);
  expect(formula.characterCoordinates.map((c) => c.name)).toEqual(['k', 'm', 'a']);
  expect(formula.characterCoordinates.every((c) => c.modulus.equals(q.sub(1)))).toBe(true);
  expect(formula.characterConditions).toContainEqual({
    kind: 'nonsquare-multiplier',
    coordinate: 1,
  });
  expect(
    new RationalLaurentPolynomial(q.sub(1), 2).equals(formula.normCondition.powers[0].exponent),
  ).toBe(true);
  expect(
    formula.terms.map((t) =>
      t.theta.powers.map((p) => [p.coordinate, p.argument, p.exponent.toString()]),
    ),
  ).toEqual(
    [1, -1].map((sign) => [
      [0, x.expression, String(sign)],
      [1, x.expression, String(new RationalLaurentPolynomial(-sign, 2))],
      [1, scalar.expression, '1'],
      [2, scalar.expression, '2'],
    ]),
  );
  expect(formula.terms.every((t) => t.coefficient.equals(1))).toBe(true);
  const opposite = faithful(three, row, { vector: plane, scalar, lift: -1 });
  for (const fieldSize of [5, 7, 9, 27]) {
    const n = fieldSize - 1;
    const phase = new Rational(1, n);
    const t = phase.div(2);
    // Normalize the supplied multiplier residue before taking its half.
    const input = { fieldSize, character: [2, n + 1, -1], eigenvalues: { x: phase, t } };
    const result = formula.specialize(input);
    const expected = CyclotomicNumber.rootOfUnity(n, 1).add(CyclotomicNumber.rootOfUnity(n, -2));
    expect(result.scalarExponent).toBe(-1n);
    expect(result.value.equals(expected)).toBe(true);
    expect(result.polynomial).toEqual(new CyclotomicHalfPolynomial([1]).scale(expected));
    expect(opposite.polynomialValue(input)).toEqual(result.polynomial.scale(-1));
    expect(
      opposite.polynomialValue({ ...input, eigenvalues: { x: phase, t: t.add(half) } }),
    ).toEqual(result.polynomial);
  }
});

// On the elliptic torus of GL2 the exponent-one cuspidal character
// at a generator is -(zeta + zeta^q). Its norm is a nonsquare.
it('retains the affine numerator k + m/(q-1) on a unitary return', () => {
  const vector = {
    ...odd,
    cycles: [{ length: 1, sign: -1, multiplicity: 1, element: z }],
  } as const;
  const formula = faithful(
    three,
    { factors: [unitary], multiplierCharacter: 'm' },
    { vector, scalar, lift: 1 },
  );
  expect(formula.degree.equals(q.sub(1))).toBe(true);
  expect(formula.characterCoordinates[0].modulus.equals(q.add(1))).toBe(true);
  expect(formula.characterCoordinates[0].multiplierPower).toBe(1);
  expect(formula.terms.every((t) => t.coefficient.equals(-1))).toBe(true);
  for (const fieldSize of [3, 5, 7, 9]) {
    const order = fieldSize ** 2 - 1;
    const input = {
      fieldSize,
      character: [0, 1],
      eigenvalues: { z: new Rational(1, fieldSize + 1), t: new Rational(1, 2 * (fieldSize - 1)) },
    };
    const expected = CyclotomicNumber.rootOfUnity(order, 1)
      .add(CyclotomicNumber.rootOfUnity(order, fieldSize))
      .neg();
    expect(formula.specialize(input).value.equals(expected)).toBe(true);
  }
});

it('checks the B2 principal Green polynomial from the stored Spin oracle and its degree-80 covering row', () => {
  const oracle = readFixture(
    'spin-b-values.json',
    new URL('./fixtures/oracles/spin-b-values.json', import.meta.url),
  ).cases[0];
  const index = oracle.greenRowNames.indexOf('B2:1|1');
  expect(index).toBeGreaterThanOrEqual(0);
  for (const [label, column] of [
    ['11111', '11111'],
    ['5', '5(1)'],
  ] as const) {
    const vector = { ...odd, plusOne: { rank: 2, unipotentLabel: label }, cycles: [] };
    const formula = faithful(
      rootdatum('so', 5),
      { factors: [linear, unitary], multiplierCharacter: 'm' },
      { vector, lift: 1 },
    );
    const expected = polynomial(api, oracle.green[index][oracle.columnNames.indexOf(column)]).scale(
      -1,
    );
    expect(formula.terms).toHaveLength(1);
    expect(CyclotomicHalfPolynomial.of(formula.terms[0].coefficient)).toEqual(expected);
    expect(formula.terms[0].theta.powers).toEqual([]);
    const actual = formula.specialize({ fieldSize: 3, eigenvalues: {}, character: [0, 0, 1] });
    expect(actual.degree).toBe(80n);
    expect(actual.polynomial).toEqual(expected);
    expect(actual.splits).toBe(false);
  }
});

// The negative very-even labels are related by a determinant reversal.
// The principal row for the positive 2-cycle separates them by 2q.
it('keeps the connected label over the negative fixed space and its covering translate', () => {
  for (const [label, sign] of [
    ['11,2', 1],
    ['2,11', -1],
  ] as const) {
    const vector = {
      ...odd,
      cycles: [],
      minusOne: { rank: 2, form: 'split', unipotentLabel: label },
    } as const;
    const factor = { ...linear, partition: [2] };
    const formula = faithful(
      rootdatum('so', 5),
      { factors: [factor], multiplierCharacter: 'm' },
      { vector, lift: 1 },
    );
    expect(formula.parameter.vector.minusOne?.unipotentLabel).toBe(label);
    expect(formula.terms).toHaveLength(1);
    expect(formula.terms[0].coefficient.equals(q.mul(sign))).toBe(true);
    expect(formula.terms[0].theta.powers[0].exponent.equals(q.add(1))).toBe(true);
    for (const fieldSize of [3, 5, 9]) {
      const input = { fieldSize, character: [0, 1], eigenvalues: {} };
      const result = formula.specialize(input);
      // x² = -μ at q=3 is an allowed type A slot.
      expect(result.splits).toBe(fieldSize === 3);
      expect(result.polynomial).toEqual(CyclotomicHalfPolynomial.of(q.mul(-sign)));
      const original = generalSpinCharacter(fieldSize, {
        kind: 'faithful',
        symbol: [[0], []],
        multiplier: new Rational(1, fieldSize - 1),
        factors: [{ ...factor, phase: new Rational(0) }],
      });
      expect(
        original.values({
          primary: [
            { eigenvalue: 1, partition: [1], signs: [1] },
            { eigenvalue: -1, partition: [2, 2], signs: [] },
          ],
          column: { plusOne: '1', minusOne: label },
          lift: -1,
        })[0],
      ).toEqual(result.polynomial.scale(-1));
    }
  }
});

const even = {
  kind: 'even-orthogonal',
  stratum: 'semisimple-cycles',
  orientation: 'even',
} as const;

it('pairs the two SO4 component transports with the selected dual D frame', () => {
  const fixed = { rank: 2, form: 'split', unipotentLabel: '11,2' } as const;
  const vector = { ...even, cycles: [], plusOne: fixed, minusOne: fixed };
  const factor = { ...linear, partition: [4] };
  const direct = faithful(
    rootdatum('so', 8),
    { factors: [factor], multiplierCharacter: 'm' },
    { vector, lift: 1 },
  );
  const reversed = faithful(
    rootdatum('so', 8),
    { factors: [factor], multiplierCharacter: 'm', orientation: -1 },
    { vector, lift: 1 },
  );
  const sum = q.pow(2).add(q);
  expect(new RationalLaurentPolynomial(sum, 2).equals(direct.terms[0].coefficient)).toBe(true);
  expect(
    new RationalLaurentPolynomial(sum.add(q.mul(2)), 2).equals(direct.terms[1].coefficient),
  ).toBe(true);
  const expected = CyclotomicHalfPolynomial.of(sum.add(q).neg());
  for (const fieldSize of [3, 5, 7, 9]) {
    const point = { fieldSize, character: [0, 1], eigenvalues: {} };
    expect(direct.polynomialValue(point)).toEqual(expected);
    expect(reversed.polynomialValue(point).isZero).toBe(true);
  }
});

it('resolves signed Frobenius starts on a degree-two unitary primary before halving', () => {
  const b = symbolicElement('b', { fieldDegree: 4, norm: one, normToDegree: 2 });
  const vector = {
    ...even,
    cycles: [{ element: b, length: 2, sign: -1, multiplicity: 1 }],
  } as const;
  const factor = { ...unitary, degree: 2 };
  for (const orientation of [1, -1] as const) {
    const formula = faithful(
      rootdatum('so-', 4),
      { factors: [factor], orientation, multiplierCharacter: 'm' },
      { vector, lift: 1, scalar },
    );
    expect(formula.terms).toHaveLength(2);
    expect(
      formula.terms.some((t) =>
        t.theta.powers.some(
          (p) => p.argument.kind === 'frobenius' && p.exponent.denominator === 2n,
        ),
      ),
    ).toBe(true);
    for (const fieldSize of [3, 5]) {
      const mu = new Rational(1, fieldSize - 1);
      const t = mu.div(2);
      const phase = new Rational(fieldSize, fieldSize ** 2 + 1);
      const actual = formula.specialize({
        fieldSize,
        character: [1, 1],
        eigenvalues: { b: phase, t },
      });
      const dual = mu.add(1).div(fieldSize ** 2 + 1);
      expect(actual.phases).toEqual([dual]);
      const reference = generalSpinCharacter(fieldSize, {
        kind: 'faithful',
        symbol: [[], []],
        orientation,
        multiplier: mu,
        factors: [{ ...factor, phase: dual }],
      });
      expect(actual.polynomial).toEqual(
        reference.values({
          primary: [{ ...factor, phase }],
          lift: 1,
          scalar: t,
          orientation: 'even',
        })[0],
      );
    }
  }
});

it('compares repeated GL and U returns coefficient by coefficient on mixed classes in both forms', () => {
  for (const [group, dimension, partition, oddMultiplicity] of [
    [rootdatum('so', 8), 8, [2], false],
    [rootdatum('so-', 10), 10, [2, 1], true],
  ] as const) {
    const first = { ...linear, partition: [2] };
    const second = { ...unitary, partition };
    const vector = {
      ...even,
      cycles: [
        { element: x, length: 1, sign: 1, multiplicity: 2, unipotentPartition: first.partition },
        {
          element: z,
          length: 1,
          sign: -1,
          multiplicity: partition.reduce((sum: number, part: number) => sum + part, 0),
          unipotentPartition: partition,
        },
      ],
    } as const;
    for (const orientation of [1, -1] as const) {
      const formula = faithful(
        group,
        { ...row, orientation, factors: [first, second] },
        { vector, lift: -1, scalar },
      );
      expect(formula.dimension).toBe(dimension);
      for (const fieldSize of [5, 9]) {
        const mu = new Rational(1, fieldSize - 1);
        const gamma = new Rational(1, fieldSize + 1);
        const t = mu.mul(Number(oddMultiplicity)).div(2);
        const actual = formula.specialize({
          fieldSize,
          eigenvalues: { t, x: mu, z: gamma },
          character: [0, 0, 1, 2],
        });
        const reference = generalSpinCharacter(fieldSize, {
          kind: 'faithful',
          symbol: [[], []],
          multiplier: mu,
          orientation,
          twist: 2,
          factors: [
            { ...first, phase: new Rational(0) },
            { ...second, phase: mu.div(fieldSize + 1) },
          ],
        });
        expect(actual.polynomial.isZero).toBe(false);
        expect(actual.polynomial).toEqual(
          reference.values({
            primary: [
              { ...first, phase: mu },
              { ...second, phase: gamma },
            ],
            orientation: 'even',
            lift: -1,
            scalar: t,
          })[0],
        );
        expect(actual.splits).toBe(reference.splits);
      }
    }
  }
});

it('gives the prime-to-p torus index at the identity for long returns of either sign', () => {
  for (const degree of [3, 7]) {
    let numerator = api.LaurentPolynomial.of(1);
    for (let j = 1; j <= degree; j++) {
      numerator = numerator.mul(q.pow(2 * j).sub(1));
    }
    for (const sign of [1, -1] as const) {
      const formula = faithful(
        rootdatum('so', 2 * degree + 1),
        { factors: [{ ...linear, degree, sign }], multiplierCharacter: 'm' },
        { vector: { ...odd, plusOne: { rank: degree }, cycles: [] }, lift: 1 },
      );
      const expected = numerator.divExact(q.pow(degree).sub(sign));
      expect(formula.degree.equals(expected)).toBe(true);
      expect(formula.terms).toHaveLength(1);
      expect(formula.terms[0].coefficient.equals(expected)).toBe(true);
      expect(formula.polynomialValue({ fieldSize: 3, eigenvalues: {}, character: [1, 1] })).toEqual(
        CyclotomicHalfPolynomial.of(expected),
      );
    }
  }
});

it('validates the affine dual orbits and Clifford norm even on a vanishing class', () => {
  const formula = faithful(
    three,
    { ...row, factors: [unitary] },
    { vector: plane, lift: 1, scalar },
  );
  expect(formula.terms).toEqual([]);
  const input = {
    fieldSize: 5,
    character: [0, 1, 0],
    eigenvalues: { t: new Rational(1, 8), x: new Rational(1, 4) },
  };
  expect(formula.specialize(input).polynomial.isZero).toBe(true);
  expect(() => formula.specialize({ ...input, character: [0, 2, 0] })).toThrow(/nonsquare/);
  const forbidden = faithful(
    rootdatum('so', 5),
    { factors: [{ ...linear, degree: 2 }], multiplierCharacter: 'm' },
    { vector: { ...odd, plusOne: { rank: 2 }, cycles: [] }, lift: 1 },
  );
  expect(() => forbidden.specialize({ fieldSize: 5, character: [3, 1], eigenvalues: {} })).toThrow(
    /c spaces/,
  );
  expect(() =>
    formula.specialize({ ...input, eigenvalues: { ...input.eigenvalues, t: 0 } }),
  ).toThrow(/spinor norm/);
  expect(() =>
    formula.specialize({ ...input, eigenvalues: { ...input.eigenvalues, t: new Rational(1, 24) } }),
  ).toThrow(/equality|rational/);
  expect(() => formula.specialize({ ...input, fieldSize: 4, eigenvalues: { t: 0, x: 0 } })).toThrow(
    /characteristic/,
  );
  const duplicate = faithful(
    rootdatum('so', 5),
    { ...row, factors: [linear, { ...linear, character: 'b' }] },
    { vector: { ...odd, plusOne: { rank: 2 }, cycles: [] }, lift: 1 },
  );
  expect(() =>
    duplicate.polynomialValue({ fieldSize: 7, character: [0, 1, 1, 0], eigenvalues: {} }),
  ).toThrow(/disjoint/);
});
