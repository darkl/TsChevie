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

/** Verify the complete nonregular quadratic formulas through a supplied public import. */
export function verifyQuadraticStratumFixtures(api: PublicAPI): number {
  for (const c of quadraticStratumCases) {
    verifyQuadraticStratumCase(api, c);
  }
  return quadraticStratumCases.length;
}
