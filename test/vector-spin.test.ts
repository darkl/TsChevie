import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { so5LiteratureRows, so5LiteratureArguments } from './fixtures/SO5Literature.ts';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';

const {
  Rational,
  CyclotomicNumber,
  CyclotomicHalfPolynomial,
  q,
  rootdatum,
  vectorSpinCharacterExpression: vector,
  orthogonalCharacterExpression: orthogonal,
} = api;
const one = api.symbolicConstant(1);
const norm = api.symbolicElement('N', { fieldDegree: 1 });
const twist = { norm, normCharacter: 'nu' };
const split = { degree: 1, sign: 1, partition: [1], character: 'a' } as const;
const x = api.symbolicElement('x', { fieldDegree: 1 });
const z = api.symbolicElement('z', { fieldDegree: 2, norm: one });
const plane = {
  kind: 'odd-orthogonal',
  stratum: 'regular-cycles',
  minusOne: 'absent',
  cycles: [{ length: 1, sign: 1, element: x }],
} as const;
const three = rootdatum('so', 3);
const row = { factors: [split] };

// GSpin3 = GL2, with projection diag(A,B) ↦ A/B and Clifford norm AB.
// The inflated principal series twisted by det^r gives
// (AB)^r ((A/B)^k + (B/A)^k), including on nonsquare norms.
it('keeps both determinant arguments, the norm and the splitting domain formal', () => {
  const source = orthogonal(three, row, plane);
  const formula = vector(source, twist);
  expect(formula.target).toBe('GSpin');
  expect(formula.kind).toBe('individual');
  expect(formula.restriction.kind).toBe('conditional');
  expect(formula.characterCoordinates.map((c) => c.name)).toEqual(['a', 'nu']);
  expect(formula.characterCoordinates[1].modulus.equals(q.sub(1))).toBe(true);
  expect(formula.degree.equals(q.add(1))).toBe(true);
  expect(formula.terms.map((t) => t.theta.argument)).toEqual([
    [x.expression, norm.expression],
    [{ kind: 'power', value: x.expression, exponent: -1 }, norm.expression],
  ]);
  expect(formula.terms.every((t) => t.coefficient.equals(1))).toBe(true);
  expect(
    new api.RationalLaurentPolynomial(q.sub(1), 2).equals(formula.normCondition.powers[0].exponent),
  ).toBe(true);
  const test = formula.restriction.orbits[0];
  expect(test.partners).toEqual([0]);
  expect(test.halfModulus.equals(new api.RationalLaurentPolynomial(q.sub(1), 2))).toBe(true);
  for (const fieldSize of [5, 7, 9, 27]) {
    const m = fieldSize - 1;
    const mu = new Rational(3, m);
    const phase = new Rational(1, m);
    const point = { fieldSize, eigenvalues: { x: phase, N: mu }, character: [1, -2] };
    const value = formula.specialize(point);
    const root = CyclotomicNumber.rootOfUnity(m);
    const expected = root
      .add(CyclotomicNumber.rootOfUnity(m, m - 1))
      .mul(CyclotomicNumber.rootOfUnity(m, -6));
    expect(value.value.equals(expected)).toBe(true);
    expect(value.polynomial).toEqual(new CyclotomicHalfPolynomial([1]).scale(expected));
    expect(value.kind).toBe('individual');
    expect(value.splits).toBe(fieldSize === 5);
    const actual = api.generalSpinCharacter(fieldSize, {
      kind: 'vector',
      row,
      dimension: 3,
      character: [1],
      twist: -2,
    });
    expect(value.splits).toBe(actual.splits);
    for (const lift of [1, -1] as const) {
      const [v] = actual.values({
        primary: [
          { eigenvalue: 1, partition: [1], signs: [1] },
          { degree: 1, sign: 1, phase, partition: [1] },
        ],
        lift,
        scalar: mu.div(2),
        column: { plusOne: '1' },
      });
      expect(value.polynomial.toCanonical(m)).toEqual(v.toCanonical(m));
    }
    expect(() =>
      formula.specialize({ ...point, eigenvalues: { x: phase, N: new Rational(2, m) } }),
    ).toThrow(/spinor/i);
  }
});

const oracle = readFixture(
  'gspin-values.json',
  new URL('./fixtures/oracles/gspin-values.json', import.meta.url),
);
it('keeps the Julia GSpin8 unipotent columns distinct in both Witt forms before assigning the twist', () => {
  for (const [form, input, symbol, characterIndex] of [
    ['split', rootdatum('so', 8), '(0,1,2,3|)', 13],
    ['nonsplit', rootdatum('so-', 8), '(0,1,4|1)', 6],
  ] as const) {
    const classes = api.evenOrthogonalClassTypes(input, { scope: 'all' });
    const example = requiredFixture(
      oracle.cases.find(
        (c) =>
          c.dimension === 8 &&
          c.characteristic === 0 &&
          !c.invertCenter &&
          c.twisted === (form === 'nonsplit'),
      ),
    );
    expect(example.unipotentRowNames[characterIndex]).toBe(symbol);
    const values = requiredFixture(example.unipotent)[characterIndex];
    const row = { factors: [], residual: { rank: 4, form, characterIndex } };
    for (const unipotentLabel of ['3311(11)', '3311(2)', '3221(11)']) {
      const p = classes.classInfo({
        primary: [],
        plusOne: { rank: 4, form, unipotentLabel },
      }).parameter;
      const expression = vector(orthogonal(input, row, p), twist);
      expect(expression.restriction.kind).toBe('individual');
      const coefficient = expression.terms[0]?.coefficient ?? q.mul(0);
      expect(canonicalHalfPolynomial(coefficient)).toEqual(
        values[example.columnNames.indexOf(unipotentLabel)],
      );
      const actual = expression.polynomialValue({
        fieldSize: 5,
        eigenvalues: { N: new Rational(1, 2) },
        character: [1],
      });
      expect(actual).toEqual(CyclotomicHalfPolynomial.of(coefficient).scale(-1));
    }
  }
});

it('checks the negative plane discriminant against the Clifford norm in both Witt forms', () => {
  for (const [input, form, sign] of [
    [rootdatum('so', 4), 'split', 1],
    [rootdatum('so-', 4), 'nonsplit', -1],
  ] as const) {
    const p = api.evenOrthogonalClassTypes(input, { scope: 'all' }).classInfo({
      primary: [],
      plusOne: { rank: 1, form: 'split' },
      minusOne: { rank: 1, form },
    }).parameter;
    const source = orthogonal(
      input,
      { factors: [], residual: { rank: 2, form, characterIndex: 0 }, spinorTwist: true },
      p,
    );
    const formula = vector(source, twist);
    expect(formula.normCondition).toMatchObject({ sign, quadraticMinusOne: true, powers: [] });
    for (const fieldSize of [3, 5, 7, 9]) {
      const parity = sign * (-1) ** ((fieldSize - 1) / 2);
      const power = Number(parity === -1);
      const a = {
        fieldSize,
        eigenvalues: { N: new Rational(power, fieldSize - 1) },
        character: [0],
      };
      expect(formula.specialize(a).value.equals(parity)).toBe(true);
      expect(() =>
        formula.specialize({ ...a, eigenvalues: { N: new Rational(1 - power, fieldSize - 1) } }),
      ).toThrow(/spinor/i);
    }
  }
});

it('matches negated decorated returns after both inversion and Frobenius', () => {
  const input = rootdatum('so', 13);
  for (const sign of [1, -1] as const) {
    const f = { ...split, degree: 3, sign };
    const factors = [f, { ...f, character: 'b' }];
    const parameter = api.oddOrthogonalClassTypes(input, { scope: 'all' }).classInfo({
      primary: factors,
      plusOne: { rank: 0 },
    }).parameter;
    const expression = vector(orthogonal(input, { factors }, parameter));
    expect(expression.restriction.orbits[0].partners).toEqual([0, 1]);
    expect(expression.restriction.orbits[0].modulus.equals(q.pow(3).sub(sign))).toBe(true);
    for (const fieldSize of [3, 9]) {
      const d = fieldSize ** 3 - sign;
      const character = [1, -(fieldSize ** 2) * (1 + d / 2)];
      // Orders 13 and 73 give distinct full reciprocal triples over F9.
      // Only the dual exponents need the full modulus for the negation test.
      let order = d;
      if (fieldSize === 9) {
        order = 73;
        if (sign === 1) {
          order = 13;
        }
      }
      const phases = { x1: new Rational(1, order), x2: new Rational(5, order) };
      const value = expression.specialize({ fieldSize, character, eigenvalues: phases });
      expect(value.negationPermutation).toEqual([1, 0]);
      expect(value.kind).toBe('pair-sum');
      expect(
        api.generalSpinCharacter(fieldSize, {
          kind: 'vector',
          dimension: 13,
          row: { factors },
          character,
        }).splits,
      ).toBe(true);
    }
  }
});

it('recognizes a split with equal fixed symbols and no free returns before choosing q', () => {
  const input = rootdatum('so', 5);
  const parameter = api.oddOrthogonalClassTypes(input, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 2 },
  }).parameter;
  const fixed = { rank: 1, characterIndex: 1 };
  const row = { factors: [], residual: fixed, negative: fixed };
  const restriction = vector(orthogonal(input, row, parameter));
  expect(restriction.kind).toBe('pair-sum');
  expect(restriction.degree.equals(q.pow(2).add(1))).toBe(true);
  const pair = restriction.specialize({ fieldSize: 3, character: [], eigenvalues: {} });
  expect(pair.negationPermutation).toEqual([]);
  expect(pair.spinConstituentDegree).toEqual(5n);
  expect(pair.value.equals(10)).toBe(true);
  expect(api.generalSpinCharacter(3, { kind: 'vector', dimension: 5, row }).splits).toBe(true);
});

it('uses the proper D orientation test on a self-opposite slot of odd multiplicity', () => {
  const input = rootdatum('so', 6);
  const parameter = api.evenOrthogonalClassTypes(input, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 3, form: 'split' },
  }).parameter;
  const source = orthogonal(input, { factors: [{ ...split, partition: [3] }] }, parameter);
  const formula = vector(source);
  expect(formula.restriction.orbits[0].excludeOrderFour).toBe(true);
  const value = formula.specialize({ fieldSize: 5, character: [1], eigenvalues: {} });
  expect(value.kind).toBe('individual');
  expect(value.splits).toBe(false);
});

it('distinguishes a pair sum from an individual restriction on the same formal SO3 family', () => {
  const formula = vector(orthogonal(three, row, plane));
  expect(formula.kind).toBe('conditional');
  const point = { fieldSize: 9, eigenvalues: { x: new Rational(1, 4) } };
  const pair = formula.specialize({ ...point, character: [2] });
  expect(pair.kind).toBe('pair-sum');
  expect(pair.negationPermutation).toEqual([0]);
  expect(pair.spinConstituentDegree).toBe(5n);
  expect(pair.value.equals(-2)).toBe(true);
  const member = formula.specialize({ ...point, character: [1] });
  expect(member.kind).toBe('individual');
  expect(member.spinConstituentDegree).toBe(10n);
  expect(member.value.isZero).toBe(true);
  expect(() =>
    formula.specialize({ ...point, character: [1], eigenvalues: { x: new Rational(1, 8) } }),
  ).toThrow(/spinor/i);
  // SO3(3) = S4. Its two-dimensional row restricts to the two
  // nontrivial linear characters of A4, whose sum at a 3-cycle is −1.
  const regular = api.oddOrthogonalClassTypes(three, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 1, unipotentLabel: '2' },
  }).parameter;
  const small = vector(orthogonal(three, { factors: [{ ...split, sign: -1 }] }, regular));
  expect(small.degree.equals(q.sub(1))).toBe(true);
  const a = small.specialize({ fieldSize: 3, character: [1], eigenvalues: {} });
  expect(a.kind).toBe('pair-sum');
  expect(a.polynomial).toEqual(new CyclotomicHalfPolynomial([-1]));
});

it('checks the norm and dual data even on a torus miss', () => {
  const source = orthogonal(three, row, {
    ...plane,
    cycles: [{ length: 1, sign: -1, element: z }],
  });
  const formula = vector(source, twist);
  expect(formula.terms).toEqual([]);
  const p = {
    fieldSize: 7,
    eigenvalues: { z: new Rational(1, 8), N: new Rational(1, 6) },
    character: [1, 0],
  };
  expect(formula.specialize(p).value.isZero).toBe(true);
  expect(() => formula.specialize({ ...p, character: [0, 0] })).toThrow(/orbit/);
  expect(() =>
    formula.specialize({ ...p, eigenvalues: { ...p.eigenvalues, N: new Rational(0) } }),
  ).toThrow(/spinor/i);
  expect(() => vector(source, { ...twist, norm: z })).toThrow(/base field/);
  expect(() => vector(source, { ...twist, normCharacter: 'a' })).toThrow(/distinct/);
  expect(() =>
    formula.specialize({
      ...p,
      fieldSize: 8,
      eigenvalues: { z: new Rational(1, 9), N: new Rational(0) },
    }),
  ).toThrow(/characteristic/);
});

// Breeding Table 9, D2 and D5, in the independently matched SO5 chart.
// One negative torus cycle changes the Deligne–Lusztig sign for a regular dual row.
it('retains the published SO5 coefficients through mixed classes and a formal norm twist', () => {
  const group = rootdatum('so', 5);
  const classes = api.oddOrthogonalClassTypes(group, { scope: 'all' });
  for (const test of so5LiteratureRows) {
    const parameter = classes.classInfo(test.profile).parameter;
    const label = {
      factors: [
        { ...split, sign: -1 },
        { ...split, character: 'b' },
      ],
    } as const;
    const formula = vector(orthogonal(group, label, parameter), twist);
    expect(formula.terms.map((t) => t.theta.argument)).toEqual(
      so5LiteratureArguments.map((args) => [...args, norm.expression]),
    );
    for (const term of formula.terms) {
      const p = new api.LaurentPolynomial(
        test.coefficient.coefficients.map(BigInt),
        test.coefficient.valuation,
      );
      expect(term.coefficient.equals(p.mul(-1))).toBe(true);
    }
    const phase = new Rational(1, 10);
    const mu = new Rational(1, 8);
    const point = { fieldSize: 9, character: [1, 1, 3], eigenvalues: { x1: phase, N: mu } };
    const fixed = api.generalSpinCharacter(9, {
      kind: 'vector',
      row: label,
      dimension: 5,
      character: [1, 1],
      twist: 3,
    });
    const expected = fixed.values({
      primary: [
        { eigenvalue: 1, partition: test.plusPartition, signs: [1] },
        { degree: 1, sign: -1, phase, partition: [1] },
      ],
      lift: 1,
      scalar: mu.div(2),
      column: { plusOne: requiredFixture(test.profile.plusOne.unipotentLabel) },
    })[0];
    expect(formula.polynomialValue(point).toCanonical(40)).toEqual(expected.toCanonical(40));
  }
});
