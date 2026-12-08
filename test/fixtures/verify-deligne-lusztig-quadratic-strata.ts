import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  SymplecticExpressionParameter,
} from '../../src/index.js';
import {
  quadraticStratumCases,
  type QuadraticStratumCase,
} from './deligne-lusztig-quadratic-strata.ts';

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

/** Select a symbolic stratum without choosing a field size, eigenvalue or character. */
export function quadraticStratumParameter(
  api: PublicAPI,
  c: QuadraticStratumCase,
): SymplecticExpressionParameter {
  let degree = 1;
  let multiplier = api.symbolicConstant(1);
  if (c.form === 'csp') {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  if (c.branch === 'square-multiplier') {
    degree = 2;
  }
  const parameter = {
    kind: 'symplectic' as const,
    stratum: 'quadratic' as const,
    element: api.symbolicElement('a', { fieldDegree: degree }),
    multiplier,
    unipotent: c.unipotent,
    relation: c.branch,
  };
  return parameter;
}

/** Assert every exact coefficient, theta argument and independent class condition. */
export function verifyQuadraticStratumCase(
  api: PublicAPI,
  c: QuadraticStratumCase,
): ConstrainedDeligneLusztigExpression {
  const expression = api.deligneLusztigExpression(
    api.rootdatum(c.form, 4),
    [0, 1, 0],
    quadraticStratumParameter(api, c),
  );
  const terms = expression.terms.map((term) => ({
    coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
    argument: term.theta.argument,
  }));
  const expected = c.arguments.map((argument) => ({ coefficient: c.coefficient, argument }));
  const order = (term: { readonly argument: readonly EigenvalueExpression[] }): string =>
    JSON.stringify(term.argument);
  assert.deepEqual(
    terms.sort((a, b) => order(a).localeCompare(order(b))),
    expected.sort((a, b) => order(a).localeCompare(order(b))),
    c.name,
  );
  assert.deepEqual(expression.conditions, c.conditions, c.name);
  assert.equal('fieldSize' in expression, false);
  assert(Object.isFrozen(expression) && Object.isFrozen(expression.conditions));
  assert.equal(expression.terms.length, 2);
  return expression;
}

/**
 * Specialize only after the complete formal assertions, and compare every
 * rational unipotent label with the existing exact mixed-class evaluator.
 * The exchanged A1 pair has two regular rational labels; both are checked.
 */
export function verifyQuadraticStratumSpecializations(
  api: PublicAPI,
  c: QuadraticStratumCase,
  q: number,
): number {
  const expression = verifyQuadraticStratumCase(api, c);
  const G = expression.group;
  let a = new api.Rational(1, q - 1);
  let mu = new api.Rational(0);
  if (c.form === 'csp') {
    mu = new api.Rational(1, q - 1);
    a = new api.Rational(0);
  }
  if (c.branch === 'square-multiplier') {
    a = new api.Rational(1, 2 * (q - 1));
  }
  const point = [a, mu.sub(a.mul(q))];
  let coordinates = point;
  if (c.form === 'csp') {
    coordinates = [mu, mu.sub(point[0]), mu.sub(point[1])];
  }
  const splitting = api.rationalSemisimpleClasses(G, api.ss(G, coordinates), q);
  const mixed = api.mixedClasses(splitting);
  let labels = ['11'];
  if (c.unipotent === 'regular') {
    labels = ['2'];
  }
  if (c.branch === 'square-multiplier') {
    labels = ['11,11'];
    if (c.unipotent === 'regular') {
      labels = ['2,2(11)', '2,2(2)'];
    }
  }
  const classes = mixed.classes.filter((cl) => labels.includes(cl.representative.name));
  assert.deepEqual(
    classes.map((cl) => cl.representative.name),
    labels,
  );
  const length = expression.coordinateWeights.length;
  const characters = [
    Array<bigint>(length).fill(0n),
    Array.from({ length }, (_, i) => BigInt(Number(i === 0))),
    Array.from({ length }, (_, i) => BigInt(Number(i === length - 1))),
    Array.from({ length }, (_, i) => BigInt(i + 1)),
    Array.from({ length }, (_, i) => 2n * BigInt(i + 1)),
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
      eigenvalues: { a, mu },
      character,
    });
    for (const cl of classes) {
      const reference = api.deligneLusztigMixedValue(mixed, expression.torus, cl, {
        character: ambient,
      });
      assert(
        specialized.value.equals(reference.value),
        `${c.name} q=${q}, ${cl.representative.name}, theta=${character}`,
      );
      checks++;
    }
  }
  return checks;
}

/** Verify complete formal formulas and supplemental exact specializations through a public import. */
export function verifyQuadraticStratumFixtures(api: PublicAPI): {
  formulas: number;
  specializations: number;
} {
  let specializations = 0;
  for (const c of quadraticStratumCases) {
    verifyQuadraticStratumCase(api, c);
    let fields = [4, 5];
    if (c.form === 'csp') {
      fields = [3, 4, 5];
    }
    if (c.branch === 'square-multiplier') {
      fields = [3, 5, 9];
    }
    for (const q of fields) {
      specializations += verifyQuadraticStratumSpecializations(api, c, q);
    }
  }
  return { formulas: quadraticStratumCases.length, specializations };
}
