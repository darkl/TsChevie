import assert from 'node:assert/strict';
import type {
  Rational,
  EigenvalueExpression,
  SymplecticExpressionParameter,
  SymbolicElementOptions,
  ConstrainedDeligneLusztigExpression,
} from '../../src/index.js';
import {
  symplecticSymbolicCases,
  type SymplecticSymbolicCase,
} from './deligne-lusztig-symplectic.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'Rational'
  | 'ss'
  | 'rationalSemisimpleClasses'
  | 'mixedClasses'
  | 'deligneLusztigExpression'
  | 'deligneLusztigMixedValue'
  | 'CyclotomicHalfPolynomial'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'symbolicFrobenius'
>;

/** Construct a class parameter before any field size or character is selected. */
export function symplecticSymbolicParameter(
  api: PublicAPI,
  c: SymplecticSymbolicCase,
): SymplecticExpressionParameter {
  let mu = api.symbolicConstant(1);
  if (c.form === 'csp') {
    mu = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  if (c.stratum === 'regular-split') {
    return {
      kind: 'symplectic',
      stratum: 'regular-split',
      eigenvalues: [
        api.symbolicElement('a', { fieldDegree: 1 }),
        api.symbolicElement('b', { fieldDegree: 1 }),
      ],
      multiplier: mu,
    };
  }
  if (c.stratum === 'quadratic') {
    let options: SymbolicElementOptions = { fieldDegree: 2 };
    if (c.norm) {
      options = { fieldDegree: 2, norm: mu };
    }
    return {
      kind: 'symplectic',
      stratum: 'quadratic',
      element: api.symbolicElement('a', options),
      multiplier: mu,
      unipotent: c.unipotent,
    };
  }
  return { kind: 'symplectic', stratum: 'mixed-involution' };
}

/** Compare every symbolic coefficient, argument, norm declaration and separate class condition. */
export function verifySymplecticSymbolicCase(api: PublicAPI, c: SymplecticSymbolicCase): void {
  const parameter = symplecticSymbolicParameter(api, c);
  const expression = api.deligneLusztigExpression(api.rootdatum(c.form, 4), c.word, parameter);
  const canonical = expression.terms.map((term) => ({
    coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
    argument: term.theta.argument,
  }));
  const key = (value: { readonly argument: readonly EigenvalueExpression[] }) =>
    JSON.stringify(value.argument);
  assert.deepEqual(
    [...canonical].sort((a, b) => key(a).localeCompare(key(b))),
    [...c.terms].sort((a, b) => key(a).localeCompare(key(b))),
    c.name,
  );
  assert.deepEqual(expression.conditions, c.conditions, c.name);
  assert.equal('fieldSize' in expression, false);
  assert(Object.isFrozen(expression) && Object.isFrozen(expression.terms));
  assert(
    expression.terms.every((term) => Object.isFrozen(term) && Object.isFrozen(term.theta.argument)),
  );
  if (c.norm && parameter.stratum === 'quadratic') {
    assert(expression.elements.includes(parameter.element));
    assert.equal(parameter.element.constraints.length, 1);
    assert.deepEqual(
      api.symbolicFrobenius(parameter.element).constraints,
      parameter.element.constraints,
    );
    assert.deepEqual(api.symbolicFrobenius(parameter.element).expression, c.terms[1].argument[0]);
  }
}

interface NumericInput {
  readonly q: number;
  readonly variables: Readonly<Record<string, Rational>>;
  readonly coordinates: readonly Rational[];
}

// These exact phases are selected only for the supplemental specializations.
// Native GSp coordinates satisfy B*y=(a,b,mu), hence y=(mu,mu-a,mu-b).
function numericInput(api: PublicAPI, c: SymplecticSymbolicCase, q: number): NumericInput {
  let mu = new api.Rational(0),
    a = new api.Rational(1, q * q - 1),
    b = new api.Rational(0);
  let point = [new api.Rational(1, 2), new api.Rational(0)];
  if (c.stratum === 'regular-split') {
    a = new api.Rational(1, q - 1);
    b = new api.Rational(2, q - 1);
    if (c.form === 'csp') {
      mu = new api.Rational(1, 2);
      b = new api.Rational(0);
    }
    point = [a, b];
  } else if (c.stratum === 'quadratic') {
    if (c.norm) {
      a = new api.Rational(1, q + 1);
      if (c.form === 'csp') {
        mu = new api.Rational(1, q - 1);
        a = new api.Rational(1, q * q - 1);
      }
    } else if (c.form === 'csp' && q === 5) {
      mu = new api.Rational(1, q - 1);
      a = new api.Rational(2, q * q - 1);
    }
    point = [a, mu.sub(a.mul(q))];
  }
  let coordinates: readonly Rational[] = point;
  if (c.form === 'csp') {
    coordinates = [mu, mu.sub(point[0]), mu.sub(point[1])];
  }
  return { q, variables: { a, b, mu }, coordinates };
}

/** Compare exact later specializations with the existing mixed evaluator, including all Sp labels. */
export function verifySymplecticSpecializations(
  api: PublicAPI,
  c: SymplecticSymbolicCase,
  q: number,
): number {
  const G = api.rootdatum(c.form, 4);
  const expression: ConstrainedDeligneLusztigExpression = api.deligneLusztigExpression(
    G,
    c.word,
    symplecticSymbolicParameter(api, c),
  );
  const input = numericInput(api, c, q);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, api.ss(G, input.coordinates), q));
  let selected = mixed.classes;
  if (c.stratum === 'mixed-involution') {
    selected = mixed.classes.filter(
      (cl) => cl.representative.name === '11,2' || cl.representative.name.startsWith('11,2('),
    );
    let expected = ['11,2'];
    if (c.form === 'sp') {
      expected = ['11,2(11)', '11,2(2)'];
    }
    assert.deepEqual(
      selected.map((cl) => cl.representative.name),
      expected,
    );
  } else if (c.norm) {
    let name = '11';
    if (c.unipotent === 'regular') {
      name = '2';
    }
    selected = mixed.classes.filter((cl) => cl.representative.name === name);
    assert.equal(selected.length, 1);
  } else {
    assert.deepEqual(
      selected.map((cl) => cl.representative.name),
      ['1'],
    );
  }
  const length = expression.coordinateWeights.length;
  const characters = [
    Array<bigint>(length).fill(0n),
    Array.from({ length }, (_, i) => BigInt(Number(i === 0))),
    Array.from({ length }, (_, i) => BigInt(Number(i === length - 1))),
    Array.from({ length }, (_, i) => BigInt(i + 1)),
    Array.from({ length }, (_, i) => 4n * BigInt(Number(i === 0))),
  ];
  let checks = 0;
  for (const character of characters) {
    const ambient = Array<bigint>(G.rank).fill(0n);
    for (const [i, row] of expression.coordinateWeights.entries()) {
      for (const [j, value] of row.entries()) {
        ambient[j] += character[i] * BigInt(value);
      }
    }
    const specialized = expression.specialize({
      fieldSize: q,
      eigenvalues: input.variables,
      character,
    });
    for (const cl of selected) {
      const reference = api.deligneLusztigMixedValue(mixed, expression.torus, cl, {
        character: ambient,
      });
      assert(
        specialized.value.equals(reference.value),
        `${c.name} q=${q}, label=${cl.representative.name}, theta=${character}`,
      );
      checks++;
    }
  }
  return checks;
}

/** Full formal expectations followed by exact phase specializations through public imports. */
export function verifySymplecticSymbolicFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
} {
  let specializations = 0;
  for (const c of symplecticSymbolicCases) {
    verifySymplecticSymbolicCase(api, c);
    let fields = [3, 5];
    if (c.norm) {
      fields = [2, 3, 5];
    }
    if (c.stratum === 'regular-split') {
      fields = [7, 11];
    }
    for (const q of fields) {
      specializations += verifySymplecticSpecializations(api, c, q);
    }
  }
  return { formulas: symplecticSymbolicCases.length, specializations };
}
