import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  SymbolicElement,
} from '../../src/index.js';
import { quarticSymbolicCases, type QuarticSymbolicCase } from './deligne-lusztig-quartic.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'deligneLusztigExpression'
  | 'CyclotomicHalfPolynomial'
>;

interface QuarticParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'quartic';
  readonly element: SymbolicElement;
  readonly multiplier: SymbolicElement;
}

/** Construct a variable with an explicit intermediate norm; raw records test the shared representation too. */
export function quarticSymbolicParameter(
  api: PublicAPI,
  c: QuarticSymbolicCase,
  raw: boolean = false,
): QuarticParameter {
  let mu = api.symbolicConstant(1);
  if (c.form === 'csp') {
    mu = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  let a: SymbolicElement;
  if (raw) {
    const free = api.symbolicElement('a', { fieldDegree: 4 });
    a = {
      ...free,
      variables: [...mu.variables, ...free.variables],
      constraints: [
        { kind: 'norm', value: free.expression, fromDegree: 4, toDegree: 2, equals: mu.expression },
      ],
    };
  } else {
    const options = { fieldDegree: 4, norm: mu, normToDegree: 2 };
    a = api.symbolicElement('a', options);
  }
  return { kind: 'symplectic', stratum: 'quartic', element: a, multiplier: mu };
}

/** Compare all exact formal terms, the intermediate norm and every class condition before specialization. */
export function verifyQuarticSymbolicCase(
  api: PublicAPI,
  c: QuarticSymbolicCase,
  raw: boolean = false,
): ConstrainedDeligneLusztigExpression {
  const parameter = quarticSymbolicParameter(api, c, raw);
  const expression = api.deligneLusztigExpression(api.rootdatum(c.form, 4), c.word, parameter);
  assert.equal(expression.terms.length, 4);
  const terms = expression.terms.map((term) => ({
    coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
    argument: term.theta.argument,
  }));
  const expected = c.arguments.map((argument) => ({ coefficient: [[0, ['1']]], argument }));
  const order = (term: { readonly argument: readonly EigenvalueExpression[] }): string =>
    JSON.stringify(term.argument);
  assert.deepEqual(
    terms.sort((a, b) => order(a).localeCompare(order(b))),
    expected.sort((a, b) => order(a).localeCompare(order(b))),
  );
  assert.deepEqual(expression.conditions, c.conditions);
  assert.deepEqual(expression.elements[0].constraints, [
    {
      kind: 'norm',
      value: parameter.element.expression,
      fromDegree: 4,
      toDegree: 2,
      equals: parameter.multiplier.expression,
    },
  ]);
  assert.equal(expression.coordinates[0].field.degree, 4);
  const constraint = expression.coordinates[0].constraints.find((item) => item.kind === 'norm');
  assert(constraint !== undefined && constraint.kind === 'norm');
  assert.equal(constraint.fromDegree, 4);
  assert.equal(constraint.toDegree, 2);
  assert.equal('fieldSize' in expression, false);
  assert(Object.isFrozen(expression) && Object.isFrozen(expression.conditions));
  return expression;
}

/** Verify every regular quartic expression through a supplied public package import. */
export function verifyQuarticSymbolicFixtures(api: PublicAPI): number {
  for (const c of quarticSymbolicCases) {
    verifyQuarticSymbolicCase(api, c);
    verifyQuarticSymbolicCase(api, c, true);
  }
  return quarticSymbolicCases.length;
}
