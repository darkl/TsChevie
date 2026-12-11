import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  CyclotomicNumber,
  EigenvalueExpression,
  Rational,
  SymbolicElement,
} from '../../src/index.js';
import { splitPairCases, type SplitPairCase } from './deligne-lusztig-split-pairs.ts';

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

interface RegularSplitNormParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'regular-split-norm';
  readonly eigenvalues: readonly [SymbolicElement, SymbolicElement];
  readonly multiplier: SymbolicElement;
}

interface FixedSplitParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'fixed-split';
  readonly element: SymbolicElement;
  readonly fixed: SymbolicElement;
  readonly multiplier: SymbolicElement;
  readonly unipotent: 'identity' | 'regular';
}

/** Keep the base-field pair separate from a genuinely quadratic prescribed-norm pair. */
export function splitPairParameter(
  api: PublicAPI,
  c: SplitPairCase,
): RegularSplitNormParameter | FixedSplitParameter {
  let multiplier = api.symbolicConstant(1);
  if (c.form === 'csp') {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  const a = api.symbolicElement('a', { fieldDegree: 1 });
  if (c.stratum === 'regular-split-norm') {
    return {
      kind: 'symplectic',
      stratum: c.stratum,
      eigenvalues: [a, api.symbolicElement('b', { fieldDegree: 2, norm: multiplier })],
      multiplier,
    };
  }
  return {
    kind: 'symplectic',
    stratum: c.stratum,
    element: a,
    fixed: api.symbolicElement('b', { fieldDegree: 1 }),
    multiplier,
    unipotent: c.unipotent,
  };
}

/** Compare every canonical coefficient, formal argument, class guard and containing field. */
export function verifySplitPairCase(
  api: PublicAPI,
  c: SplitPairCase,
): ConstrainedDeligneLusztigExpression {
  const parameter = splitPairParameter(api, c);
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
    .map((argument) => ({ argument, coefficient: c.coefficient }))
    .sort((a, b) => key(a).localeCompare(key(b)));
  assert.deepEqual(actual, expected, c.name);
  assert.deepEqual(expression.conditions, c.conditions, c.name);
  assert.equal(expression.elements[0].field.degree, 1);
  if (parameter.stratum === 'regular-split-norm') {
    assert.deepEqual(expression.elements.slice(0, 2), parameter.eigenvalues);
    assert.equal(expression.elements[1].field.degree, 2);
    assert.deepEqual(expression.elements[1].constraints, [
      {
        kind: 'norm',
        value: parameter.eigenvalues[1].expression,
        fromDegree: 2,
        toDegree: 1,
        equals: parameter.multiplier.expression,
      },
    ]);
  } else {
    assert.deepEqual(expression.elements.slice(0, 2), [parameter.element, parameter.fixed]);
    assert(expression.elements.every((element) => element.field.degree === 1));
    assert(expression.elements.every((element) => element.constraints.length === 0));
  }
  assert.equal('fieldSize' in expression, false);
  assert(Object.isFrozen(expression) && Object.isFrozen(expression.parameter));
  return expression;
}

interface SplitPairPhases {
  readonly a: Rational;
  readonly b: Rational;
  readonly mu: Rational;
}

/** Independent multiplicative phases for later specialization, with q at least four. */
export function splitPairPhases(api: PublicAPI, c: SplitPairCase, q: number): SplitPairPhases {
  let a = new api.Rational(1, q - 1);
  let b = new api.Rational(0);
  let mu = new api.Rational(0);
  if (c.stratum === 'regular-split-norm') {
    b = new api.Rational(1, q + 1);
    if (c.form === 'csp') {
      a = new api.Rational(0);
      mu = new api.Rational(1, q - 1);
      b = new api.Rational(1, q * q - 1);
    }
  } else if (c.form === 'csp') {
    a = new api.Rational(0);
    b = new api.Rational(1, q - 1);
    mu = b.mul(2);
  }
  return { a, b, mu };
}

/** Compare exact character phases and each individual signed Green coefficient after specialization. */
export function verifySplitPairSpecialization(api: PublicAPI, c: SplitPairCase, q: number): number {
  const expression = verifySplitPairCase(api, c);
  const values = splitPairPhases(api, c, q);
  const phase = (value: EigenvalueExpression): Rational => {
    if (value.kind === 'constant') {
      assert.equal(value.value, 1);
      return new api.Rational(0);
    }
    if (value.kind === 'eigenvalue') {
      assert(value.name === 'a' || value.name === 'b' || value.name === 'mu');
      return values[value.name];
    }
    if (value.kind === 'power') {
      return phase(value.value).mul(value.exponent);
    }
    if (value.kind === 'product') {
      return value.factors.reduce((sum, factor) => sum.add(phase(factor)), new api.Rational(0));
    }
    throw new Error('Independent split-pair arguments use only reciprocal eigenvalues');
  };
  let coefficient = 0n;
  for (const [exponent, scalar] of c.coefficient) {
    assert.equal(exponent % 2, 0);
    assert.equal(scalar.length, 1);
    coefficient += BigInt(scalar[0]) * BigInt(q) ** BigInt(exponent / 2);
  }
  const length = expression.coordinateWeights.length;
  const characters = [
    Array<bigint>(length).fill(0n),
    ...Array.from({ length }, (_, i) => Array.from({ length }, (_, j) => BigInt(Number(i === j)))),
    Array.from({ length }, (_, i) => BigInt(i + 1)),
    Array.from({ length }, (_, i) => -BigInt(i + 1)),
  ];
  const conductor = q * q - 1;
  const terms = (
    items: readonly {
      readonly coefficient: bigint;
      readonly theta: CyclotomicNumber;
    }[],
  ): readonly string[] =>
    items
      .map((term) =>
        JSON.stringify({
          coefficient: String(term.coefficient),
          theta: term.theta.toCanonical(conductor),
        }),
      )
      .sort();
  for (const character of characters) {
    const result = expression.specialize({ fieldSize: q, eigenvalues: { ...values }, character });
    const expected = c.arguments.map((argument) => {
      let exponent = new api.Rational(0);
      for (const [i, value] of argument.entries()) {
        exponent = exponent.add(phase(value).mul(character[i]));
      }
      exponent = exponent.mul(conductor);
      assert.equal(exponent.denominator, 1n);
      return {
        coefficient,
        theta: api.CyclotomicNumber.rootOfUnity(
          conductor,
          Number(exponent.numerator % BigInt(conductor)),
        ),
      };
    });
    assert.deepEqual(terms(result.terms), terms(expected), `${c.name} q=${q}`);
    const sum = expected.reduce(
      (sum, term) => sum.add(term.theta.mul(term.coefficient)),
      api.CyclotomicNumber.of(0),
    );
    assert(result.value.equals(sum));
  }
  return characters.length;
}

/** Compare every rational centralizer label and individual term with the exact mixed evaluator. */
export function verifySplitPairMixed(
  api: PublicAPI,
  form: 'sp' | 'csp',
  q: number,
  stratum: SplitPairCase['stratum'] = 'fixed-split',
): number {
  const c = splitPairCases.find(
    (item) =>
      item.form === form &&
      item.stratum === stratum &&
      item.torus === 'mixed' &&
      item.unipotent === 'identity',
  );
  assert(c !== undefined);
  const values = splitPairPhases(api, c, q);
  const expression = verifySplitPairCase(api, c);
  let coordinates = [values.a, values.b];
  if (form === 'csp') {
    coordinates = [values.mu, values.mu.sub(values.a), values.mu.sub(values.b)];
  }
  const splitting = api.rationalSemisimpleClasses(
    expression.group,
    api.ss(expression.group, coordinates),
    q,
  );
  let expectedOrder = (BigInt(q) ** 2n - 1n) * BigInt(q - 1) ** BigInt(expression.group.rank - 2);
  if (stratum === 'fixed-split') {
    expectedOrder *= BigInt(q) * BigInt(q - 1);
  }
  assert.equal(splitting.classes.length, 1);
  assert.equal(splitting.classes[0].connectedOrder, expectedOrder);
  assert.equal(splitting.classes[0].componentCentralizerOrder, 1n);
  const mixed = api.mixedClasses(splitting);
  let labels = ['1'];
  if (stratum === 'fixed-split') {
    labels = ['11', '2'];
    if (form === 'sp' && q % 2 !== 0) {
      labels = ['11', '2(11)', '2(2)'];
    }
  }
  assert.deepEqual(
    mixed.classes.map((cl) => cl.representative.name),
    labels,
  );
  for (const [i, selected] of mixed.classes.entries()) {
    let unipotent: 'identity' | 'regular' = 'identity';
    if (i !== 0) {
      unipotent = 'regular';
    }
    const parameter = splitPairParameter(api, { ...c, unipotent });
    const formula: ConstrainedDeligneLusztigExpression = api.deligneLusztigExpression(
      expression.group,
      c.word,
      parameter,
    );
    const character = Array.from({ length: formula.coordinateWeights.length }, (_, index) =>
      BigInt(index + 1),
    );
    const ambient = Array<bigint>(expression.group.rank).fill(0n);
    for (const [i, row] of formula.coordinateWeights.entries()) {
      for (const [j, value] of row.entries()) {
        ambient[j] += character[i] * BigInt(value);
      }
    }
    const result = formula.specialize({ fieldSize: q, eigenvalues: { ...values }, character });
    const reference = api.deligneLusztigMixedValue(mixed, formula.torus, selected, {
      character: ambient,
    });
    assert(reference.value.equals(result.value));
    let points = 4;
    if (stratum === 'fixed-split') {
      points = 2;
    }
    assert.equal(reference.terms.length, points);
    let coefficient = 1n;
    if (stratum === 'fixed-split' && i === 0) {
      coefficient = 1n - BigInt(q);
    }
    assert(reference.terms.every((term) => term.greenValue.toBigInt() === coefficient));
    const conductor = q * q - 1;
    const phases = (values: readonly CyclotomicNumber[]): readonly string[] =>
      values.map((value) => JSON.stringify(value.toCanonical(conductor))).sort();
    assert.deepEqual(
      phases(reference.terms.map((term) => term.theta)),
      phases(result.terms.map((term) => term.theta)),
    );
  }
  return mixed.classes.length;
}

/** Run every independent formula and later phase comparison through the supplied package entry point. */
export function verifySplitPairFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
  mixedClasses: number;
} {
  let specializations = 0;
  for (const c of splitPairCases) {
    verifySplitPairCase(api, c);
    for (const q of [4, 5, 7]) {
      specializations += verifySplitPairSpecialization(api, c, q);
    }
  }
  let mixedClasses = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (const q of [4, 5]) {
      mixedClasses += verifySplitPairMixed(api, form, q);
      mixedClasses += verifySplitPairMixed(api, form, q, 'regular-split-norm');
    }
  }
  return { formulas: splitPairCases.length, specializations, mixedClasses };
}
