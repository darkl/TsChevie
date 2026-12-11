import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  Rational,
  SymbolicElement,
} from '../../src/index.js';
import { fixedNormCases, type FixedNormCase } from './deligne-lusztig-fixed-norm.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'deligneLusztigExpression'
  | 'CyclotomicHalfPolynomial'
  | 'CyclotomicNumber'
  | 'Rational'
  | 'ss'
  | 'rationalSemisimpleClasses'
  | 'mixedClasses'
  | 'deligneLusztigMixedValue'
>;

interface FixedNormParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'fixed-norm';
  readonly element: SymbolicElement;
  readonly fixed: SymbolicElement;
  readonly multiplier: SymbolicElement;
  readonly unipotent: 'identity' | 'regular';
}

/** Declare a norm pair and a base-field fixed pair before choosing any field size. */
export function fixedNormParameter(api: PublicAPI, c: FixedNormCase): FixedNormParameter {
  let multiplier = api.symbolicConstant(1);
  if (c.form === 'csp') {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  return {
    kind: 'symplectic',
    stratum: 'fixed-norm',
    element: api.symbolicElement('a', { fieldDegree: 2, norm: multiplier }),
    fixed: api.symbolicElement('b', { fieldDegree: 1 }),
    multiplier,
    unipotent: c.unipotent,
  };
}

/** Compare every formal argument and canonical coefficient, including empty intersections. */
export function verifyFixedNormCase(
  api: PublicAPI,
  c: FixedNormCase,
): ConstrainedDeligneLusztigExpression {
  const parameter = fixedNormParameter(api, c);
  const expression = api.deligneLusztigExpression(api.rootdatum(c.form, 4), c.word, parameter);
  const key = (term: { readonly argument: readonly EigenvalueExpression[] }): string =>
    JSON.stringify(term.argument);
  const actual = expression.terms
    .map((term) => ({
      coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
      argument: term.theta.argument,
    }))
    .sort((a, b) => key(a).localeCompare(key(b)));
  const expected = c.arguments
    .map((argument) => ({ coefficient: c.coefficient, argument }))
    .sort((a, b) => key(a).localeCompare(key(b)));
  assert.deepEqual(actual, expected, c.name);
  assert.deepEqual(expression.conditions, c.conditions, c.name);
  assert(expression.elements.includes(parameter.element));
  assert(expression.elements.includes(parameter.fixed));
  assert.deepEqual(parameter.element.constraints, [
    {
      kind: 'norm',
      value: parameter.element.expression,
      fromDegree: 2,
      toDegree: 1,
      equals: parameter.multiplier.expression,
    },
  ]);
  assert.equal('fieldSize' in expression, false);
  assert(Object.isFrozen(expression) && Object.isFrozen(expression.conditions));
  assert(Object.isFrozen(expression.parameter));
  return expression;
}

interface FixedNormPhases {
  readonly a: Rational;
  readonly b: Rational;
  readonly mu: Rational;
}

/** Exact later assignments satisfy b^2=mu and N(a)=mu, independently of Weyl enumeration. */
export function fixedNormPhases(api: PublicAPI, c: FixedNormCase, q: number): FixedNormPhases {
  let b = new api.Rational(0);
  if (c.form === 'csp') {
    b = new api.Rational(1, q - 1);
  }
  return { a: b.add(new api.Rational(1, q + 1)), b, mu: b.mul(2) };
}

/** Check every specialized theta term against independent cyclic phases and signed A1 degrees. */
export function verifyFixedNormSpecialization(api: PublicAPI, c: FixedNormCase, q: number): number {
  const expression = verifyFixedNormCase(api, c);
  const values = fixedNormPhases(api, c, q);
  const { a, b, mu } = values;
  const dual = mu.sub(a);
  let points: readonly (readonly Rational[])[] = [];
  if (c.torus === 'double-negative') {
    points = [
      [a, b],
      [dual, b],
      [b, a],
      [b, dual],
    ];
    if (c.form === 'csp') {
      points = points.map((point) => [...point, mu]);
    }
  } else if (c.torus === 'mixed') {
    points = [
      [b, a],
      [b, dual],
    ];
    if (c.form === 'csp') {
      points = [
        [b, b, a],
        [b, b, dual],
      ];
    }
  }
  let coefficient = 1n;
  if (c.unipotent === 'identity') {
    if (c.torus === 'double-negative') {
      coefficient = 1n - BigInt(q);
    } else if (c.torus === 'mixed') {
      coefficient = 1n + BigInt(q);
    }
  }
  const length = expression.coordinateWeights.length;
  const characters = [
    Array<bigint>(length).fill(0n),
    ...Array.from({ length }, (_, i) => Array.from({ length }, (_, j) => BigInt(Number(i === j)))),
    Array.from({ length }, (_, i) => BigInt(i + 1)),
    Array.from({ length }, (_, i) => -BigInt(i + 1)),
  ];
  const conductor = q * q - 1;
  for (const character of characters) {
    const result = expression.specialize({ fieldSize: q, eigenvalues: { a, b, mu }, character });
    const expected = points.map((point) => {
      let phase = new api.Rational(0);
      for (const [index, value] of point.entries()) {
        phase = phase.add(value.mul(character[index]));
      }
      const exponent = phase.mul(conductor);
      assert.equal(exponent.denominator, 1n);
      return {
        coefficient,
        theta: api.CyclotomicNumber.rootOfUnity(
          conductor,
          Number(exponent.numerator % BigInt(conductor)),
        ),
      };
    });
    const terms = (items: Readonly<typeof expected>): readonly string[] =>
      items
        .map((term) =>
          JSON.stringify({
            coefficient: String(term.coefficient),
            theta: term.theta.toCanonical(conductor),
          }),
        )
        .sort();
    assert.deepEqual(terms(result.terms), terms(expected), `${c.name} q=${q}`);
    const sum = expected.reduce(
      (value, term) => value.add(term.theta.mul(coefficient)),
      api.CyclotomicNumber.of(0),
    );
    assert(result.value.equals(sum), `${c.name} q=${q}`);
  }
  return characters.length;
}

/** Compare the independent F9 character sum with every rational rank-one unipotent label. */
export function verifyFixedNormQ3(api: PublicAPI, form: 'sp' | 'csp'): number {
  const G = api.rootdatum(form, 4);
  const one = api.symbolicConstant(1);
  const parameter = {
    kind: 'symplectic' as const,
    stratum: 'fixed-norm' as const,
    element: api.symbolicElement('a', { fieldDegree: 2, norm: one }),
    fixed: one,
  };
  const expression = api.deligneLusztigExpression(G, [0, 1, 0, 1], parameter);
  const a = new api.Rational(1, 4);
  let coordinates = [a, new api.Rational(0)];
  let character = [-1, 2];
  let labels = ['11', '2(11)', '2(2)'];
  if (form === 'csp') {
    coordinates = [new api.Rational(0), a.neg(), new api.Rational(0)];
    character = [...character, 0];
    labels = ['11', '2'];
  }
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, api.ss(G, coordinates), 3));
  assert.deepEqual(
    mixed.classes.map((cl) => cl.representative.name),
    labels,
  );
  const ambient = Array<bigint>(G.rank).fill(0n);
  for (const [i, row] of expression.coordinateWeights.entries()) {
    for (const [j, value] of row.entries()) {
      ambient[j] += BigInt(character[i]) * BigInt(value);
    }
  }
  for (const [index, cl] of mixed.classes.entries()) {
    let unipotent: 'identity' | 'regular' = 'regular';
    let coefficient = 1n;
    let expected = -2n;
    if (index === 0) {
      unipotent = 'identity';
      coefficient = -2n;
      expected = 4n;
    }
    const formula = api.deligneLusztigExpression(G, [0, 1, 0, 1], { ...parameter, unipotent });
    const result = formula.specialize({ fieldSize: 3, eigenvalues: { a }, character });
    const reference = api.deligneLusztigMixedValue(mixed, expression.torus, cl, {
      character: ambient,
    });
    assert.equal(result.value.toBigInt(), expected);
    assert.equal(reference.value.toBigInt(), expected);
    assert.equal(reference.terms.length, 4);
    assert(reference.terms.every((term) => term.greenValue.toBigInt() === coefficient));
    const actualTheta = result.terms
      .map((term) => JSON.stringify(term.theta.toCanonical(8)))
      .sort();
    const referenceTheta = reference.terms
      .map((term) => JSON.stringify(term.theta.toCanonical(8)))
      .sort();
    const independentTheta = [6, 2, 4, 4]
      .map((power) => JSON.stringify(api.CyclotomicNumber.rootOfUnity(8, power).toCanonical(8)))
      .sort();
    assert.deepEqual(actualTheta, independentTheta);
    assert.deepEqual(referenceTheta, independentTheta);
  }
  return mixed.classes.length;
}

/** Verify all symbolic identities and their separate small-field specializations via public exports. */
export function verifyFixedNormFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
  mixedClasses: number;
} {
  let specializations = 0;
  for (const c of fixedNormCases) {
    verifyFixedNormCase(api, c);
    for (const q of [2, 3, 4, 5, 7]) {
      specializations += verifyFixedNormSpecialization(api, c, q);
    }
  }
  const mixedClasses = verifyFixedNormQ3(api, 'sp') + verifyFixedNormQ3(api, 'csp');
  return { formulas: fixedNormCases.length, specializations, mixedClasses };
}
