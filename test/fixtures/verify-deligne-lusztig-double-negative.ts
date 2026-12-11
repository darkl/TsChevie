import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  Rational,
  SymbolicElement,
} from '../../src/index.js';
import { doubleNegativeCases, type DoubleNegativeCase } from './deligne-lusztig-double-negative.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'deligneLusztigExpression'
  | 'CyclotomicHalfPolynomial'
  | 'Rational'
  | 'ss'
  | 'rationalSemisimpleClasses'
  | 'mixedClasses'
  | 'deligneLusztigMixedValue'
>;

type NormPairParameter = {
  readonly kind: 'symplectic';
  readonly multiplier: SymbolicElement;
} & (
  | {
      readonly stratum: 'regular-norm';
      readonly eigenvalues: readonly [SymbolicElement, SymbolicElement];
    }
  | {
      readonly stratum: 'quadratic';
      readonly element: SymbolicElement;
      readonly unipotent: 'identity' | 'regular';
    }
);

/** Declare the two norm fibers before choosing q, using the existing repeated-pair parameter. */
export function doubleNegativeParameter(api: PublicAPI, c: DoubleNegativeCase): NormPairParameter {
  let multiplier = api.symbolicConstant(1);
  if (c.form === 'csp') {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  const a = api.symbolicElement('a', { fieldDegree: 2, norm: multiplier });
  const common = { kind: 'symplectic' as const, multiplier };
  if (c.stratum === 'repeated') {
    return { ...common, stratum: 'quadratic', element: a, unipotent: c.unipotent };
  }
  return {
    ...common,
    stratum: 'regular-norm',
    eigenvalues: [a, api.symbolicElement('b', { fieldDegree: 2, norm: multiplier })],
  };
}

/** Compare complete formal terms and keep class existence independent of torus intersection. */
export function verifyDoubleNegativeCase(
  api: PublicAPI,
  c: DoubleNegativeCase,
): ConstrainedDeligneLusztigExpression {
  const parameter = doubleNegativeParameter(api, c);
  const expression = api.deligneLusztigExpression(api.rootdatum(c.form, 4), c.word, parameter);
  const order = (term: { readonly argument: readonly EigenvalueExpression[] }): string =>
    JSON.stringify(term.argument);
  const actual = expression.terms
    .map((term) => ({
      coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
      argument: term.theta.argument,
    }))
    .sort((a, b) => order(a).localeCompare(order(b)));
  const expected = c.arguments
    .map((argument) => ({ coefficient: c.coefficient, argument }))
    .sort((a, b) => order(a).localeCompare(order(b)));
  assert.deepEqual(actual, expected, c.name);
  assert.deepEqual(expression.conditions, c.conditions, c.name);
  let elements: readonly SymbolicElement[];
  if (parameter.stratum === 'regular-norm') {
    elements = [...parameter.eigenvalues];
  } else {
    elements = [parameter.element];
  }
  for (const element of elements) {
    assert(expression.elements.includes(element));
    assert.deepEqual(element.constraints, [
      {
        kind: 'norm',
        value: element.expression,
        fromDegree: 2,
        toDegree: 1,
        equals: parameter.multiplier.expression,
      },
    ]);
  }
  if (c.torus === 'double-negative') {
    assert.deepEqual(
      expression.coordinates.slice(0, 2).map((value) => value.field.degree),
      [2, 2],
    );
    let multiplier: EigenvalueExpression = { kind: 'constant', value: 1 };
    if (c.form === 'csp') {
      multiplier = expression.coordinates[2].expression;
      assert.equal(expression.coordinates[2].field.degree, 1);
    }
    for (const coordinate of expression.coordinates.slice(0, 2)) {
      assert.deepEqual(coordinate.constraints, [
        {
          kind: 'norm',
          value: coordinate.expression,
          fromDegree: 2,
          toDegree: 1,
          equals: multiplier,
        },
      ]);
    }
  } else if (c.torus === 'positive-two-cycle') {
    assert.equal(expression.coordinates[0].field.degree, 2);
    assert.deepEqual(expression.coordinates[0].constraints, []);
  } else {
    const coordinate = expression.coordinates[0];
    let multiplier: EigenvalueExpression = { kind: 'constant', value: 1 };
    if (c.form === 'csp') {
      multiplier = expression.coordinates[1].expression;
    }
    assert.equal(coordinate.field.degree, 4);
    assert.deepEqual(coordinate.constraints, [
      {
        kind: 'norm',
        value: coordinate.expression,
        fromDegree: 4,
        toDegree: 2,
        equals: multiplier,
      },
    ]);
  }
  assert.equal('fieldSize' in expression, false);
  assert(Object.isFrozen(expression) && Object.isFrozen(expression.conditions));
  return expression;
}

interface NormPairPhases {
  readonly a: Rational;
  readonly b: Rational;
  readonly mu: Rational;
}

/** Small independent exact phases, selected only for supplemental specialization checks. */
export function doubleNegativePhases(
  api: PublicAPI,
  c: DoubleNegativeCase,
  q: number,
): NormPairPhases {
  let a = new api.Rational(1, q + 1);
  let mu = new api.Rational(0);
  if (c.form === 'csp') {
    a = new api.Rational(1, q * q - 1);
    mu = new api.Rational(1, q - 1);
  }
  let b = a.add(new api.Rational(1, q + 1));
  if (c.form === 'csp') {
    b = a.add(new api.Rational(2, q + 1));
  }
  if (c.stratum === 'repeated') {
    b = a;
  }
  return { a, b, mu };
}

/** Check exact later values and every individual theta/Green term through the existing evaluator. */
export function verifyDoubleNegativeSpecialization(
  api: PublicAPI,
  c: DoubleNegativeCase,
  q: number,
): number {
  const expression = verifyDoubleNegativeCase(api, c);
  const values = doubleNegativePhases(api, c, q);
  let coordinates = [values.a, values.b];
  if (c.form === 'csp') {
    coordinates = [values.mu, values.mu.sub(values.a), values.mu.sub(values.b)];
  }
  const splitting = api.rationalSemisimpleClasses(
    expression.group,
    api.ss(expression.group, coordinates),
    q,
  );
  const mixed = api.mixedClasses(splitting);
  let label = '1';
  if (c.stratum === 'repeated') {
    label = '11';
    if (c.unipotent === 'regular') {
      label = '2';
    }
  }
  const selected = mixed.classes.filter((cl) => cl.representative.name === label);
  assert.equal(selected.length, 1, `${c.name} q=${q} label=${label}`);
  const length = expression.coordinateWeights.length;
  const candidates = [
    Array<bigint>(length).fill(0n),
    ...Array.from({ length }, (_, i) => Array.from({ length }, (_, j) => BigInt(Number(i === j)))),
    Array.from({ length }, (_, i) => BigInt(i + 1)),
    Array.from({ length }, (_, i) => 2n * BigInt(i + 1)),
  ];
  const characters = new Map(candidates.map((character) => [character.join(','), character]));
  for (const character of characters.values()) {
    const ambient = Array<bigint>(expression.group.rank).fill(0n);
    for (const [i, row] of expression.coordinateWeights.entries()) {
      for (const [j, value] of row.entries()) {
        ambient[j] += character[i] * BigInt(value);
      }
    }
    const specialized = expression.specialize({
      fieldSize: q,
      eigenvalues: { a: values.a, b: values.b, mu: values.mu },
      character,
    });
    const reference = api.deligneLusztigMixedValue(mixed, expression.torus, selected[0], {
      character: ambient,
    });
    assert(specialized.value.equals(reference.value), `${c.name} q=${q} theta=${character}`);
    const actual = specialized.terms
      .map((term) =>
        JSON.stringify({
          coefficient: String(term.coefficient),
          theta: term.theta.toCanonical(q * q - 1),
        }),
      )
      .sort();
    const expected = reference.terms
      .map((term) =>
        JSON.stringify({
          coefficient: String(term.greenValue.toBigInt()),
          theta: term.theta.toCanonical(q * q - 1),
        }),
      )
      .sort();
    assert.deepEqual(actual, expected);
    assert.equal(reference.terms.length, c.arguments.length);
  }
  return characters.size;
}

/** Run the formal identities before all exact later public-package comparisons. */
export function verifyDoubleNegativeFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
} {
  let specializations = 0;
  for (const c of doubleNegativeCases) {
    verifyDoubleNegativeCase(api, c);
    let fields = [2, 3, 4, 5];
    if (c.stratum === 'regular') {
      fields = [4, 5, 7];
      if (c.form === 'csp') {
        fields = [3, 4, 5, 7];
      }
    }
    for (const q of fields) {
      specializations += verifyDoubleNegativeSpecialization(api, c, q);
    }
  }
  return { formulas: doubleNegativeCases.length, specializations };
}
