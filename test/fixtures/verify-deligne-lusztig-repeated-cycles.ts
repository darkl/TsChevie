import assert from 'node:assert/strict';
import type { ConstrainedDeligneLusztigExpression, SymbolicElement } from '../../src/index.js';
import {
  repeatedCycleFixtures,
  repeatedArguments,
  repeatedTorusWord,
  type RepeatedCycleFixture,
} from './deligne-lusztig-repeated-cycles.ts';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'deligneLusztigExpression'
  | 'CyclotomicHalfPolynomial'
  | 'LaurentPolynomial'
>;

export interface RepeatedCycleParameter {
  readonly kind: 'symplectic';
  readonly stratum: 'semisimple-cycles';
  readonly multiplier: SymbolicElement;
  readonly cycles: readonly {
    readonly length: number;
    readonly sign: 1 | -1;
    readonly element: SymbolicElement;
    readonly multiplicity: number;
  }[];
}

/** Construct symbolic domains with multiplicities, before choosing any field or theta. */
export function repeatedCycleParameter(
  api: PublicAPI,
  c: RepeatedCycleFixture,
  similitude: boolean,
): RepeatedCycleParameter {
  let multiplier = api.symbolicConstant(1);
  if (similitude) {
    multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
  }
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier,
    cycles: c.cycles.map((cycle) => {
      let element = api.symbolicElement(cycle.name, { fieldDegree: cycle.length });
      if (cycle.sign === -1) {
        element = api.symbolicElement(cycle.name, {
          fieldDegree: 2 * cycle.length,
          norm: multiplier,
          normToDegree: cycle.length,
        });
      }
      return { length: cycle.length, sign: cycle.sign, multiplicity: cycle.multiplicity, element };
    }),
  };
}

/** Compare every symbolic coefficient and complete theta tree, with no numerical specialization. */
export function verifyRepeatedCycleCase(
  api: PublicAPI,
  c: RepeatedCycleFixture,
  form: 'sp' | 'csp',
): ConstrainedDeligneLusztigExpression {
  const rank = c.cycles.reduce((sum, cycle) => sum + cycle.length * cycle.multiplicity, 0);
  const parameter = repeatedCycleParameter(api, c, form === 'csp');
  const expression = api.deligneLusztigExpression(
    api.rootdatum(form, 2 * rank),
    repeatedTorusWord(c.torus),
    parameter,
  );
  const actual = expression.terms
    .map((term) =>
      JSON.stringify({
        coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
        argument: term.theta.argument,
      }),
    )
    .sort();
  const coefficient = api.CyclotomicHalfPolynomial.of(
    new api.LaurentPolynomial(c.coefficient),
  ).toCanonical(1);
  const expected = repeatedArguments(c, form === 'csp')
    .map((argument) => JSON.stringify({ coefficient, argument }))
    .sort();
  assert.deepEqual(actual, expected, `${form} ${c.name}`);
  assert.equal(
    new Set(expression.terms.map((term) => JSON.stringify(term.theta.argument))).size,
    expression.terms.length,
  );
  const distinctRank = c.cycles.reduce((sum, cycle) => sum + cycle.length, 0);
  assert.equal(expression.conditions.length, distinctRank ** 2);
  assert(
    Object.isFrozen(expression) &&
      Object.isFrozen(expression.parameter) &&
      Object.isFrozen(expression.conditions),
  );
  return expression;
}

/** Replay the same full symbolic comparisons through source and installed entry points. */
export function verifyRepeatedCycleFixtures(api: PublicAPI): number {
  let count = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (const c of repeatedCycleFixtures) {
      verifyRepeatedCycleCase(api, c, form);
      count++;
    }
  }
  return count;
}
