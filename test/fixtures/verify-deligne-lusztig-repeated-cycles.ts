import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  SymbolicElement,
  SymplecticSemisimpleCycleParameter,
} from '../../src/index.js';
import {
  repeatedCycleFixtures,
  repeatedArguments,
  repeatedConditions,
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
  | 'symbolicFrobenius'
  | 'Rational'
>;

export interface RepeatedCycleParameter extends SymplecticSemisimpleCycleParameter {
  readonly multiplier: SymbolicElement;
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
  assert.deepEqual(expression.conditions, repeatedConditions(c, form === 'csp'));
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
  return (
    count +
    verifyRepeatedCycleRankTwoParity(api) +
    verifyRepeatedCycleGrouping(api) +
    verifyRepeatedCycleSpecializations(api)
  );
}

/** Verify the new rank-general block rule against the established repeated rank-two public strata. */
export function verifyRepeatedCycleRankTwoParity(api: PublicAPI): number {
  let count = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (const c of repeatedCycleFixtures.slice(0, 4)) {
      const parameter = repeatedCycleParameter(api, c, form === 'csp');
      const group = api.rootdatum(form, 4);
      const word = repeatedTorusWord(c.torus);
      const current = api.deligneLusztigExpression(group, word, parameter);
      const previous = api.deligneLusztigExpression(group, word, {
        kind: 'symplectic',
        stratum: 'quadratic',
        element: parameter.cycles[0].element,
        multiplier: parameter.multiplier,
      });
      const terms = (expression: ConstrainedDeligneLusztigExpression): readonly string[] =>
        expression.terms
          .map((term) =>
            JSON.stringify({
              coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
              argument: term.theta.argument,
            }),
          )
          .sort();
      assert.deepEqual(terms(current), terms(previous));
      assert.deepEqual(current.conditions, previous.conditions);
      count++;
    }
  }
  return count;
}

/** Duplicate orbit representatives merge before matching, including Frobenius-conjugate inputs. */
export function verifyRepeatedCycleGrouping(api: PublicAPI): number {
  let count = 0;
  for (const form of ['sp', 'csp'] as const) {
    for (const c of repeatedCycleFixtures.slice(10, 14)) {
      const parameter = repeatedCycleParameter(api, c, form === 'csp');
      const block = parameter.cycles[0];
      let dualExpression: SymbolicElement['expression'] = {
        kind: 'power',
        value: block.element.expression,
        exponent: -1,
      };
      if (form === 'csp') {
        dualExpression = {
          kind: 'product',
          factors: [parameter.multiplier.expression, dualExpression],
        };
      }
      const dual: SymbolicElement = {
        expression: dualExpression,
        field: block.element.field,
        variables: [...block.element.variables, ...parameter.multiplier.variables],
        constraints: [...block.element.constraints, ...parameter.multiplier.constraints],
      };
      const representatives = [api.symbolicFrobenius(block.element), dual];
      const rank = c.cycles[0].length * 2;
      const group = api.rootdatum(form, 2 * rank);
      const word = repeatedTorusWord(c.torus);
      const whole = api.deligneLusztigExpression(group, word, parameter);
      for (const representative of representatives) {
        const divided = api.deligneLusztigExpression(group, word, {
          ...parameter,
          cycles: [
            { ...block, multiplicity: 1 },
            { ...block, element: representative, multiplicity: 1 },
          ],
        });
        assert.deepEqual(divided.terms, whole.terms);
        assert.deepEqual(divided.conditions, whole.conditions);
        assert.equal(divided.parameter.stratum, 'semisimple-cycles');
        if (divided.parameter.stratum !== 'semisimple-cycles') {
          throw new Error('Expected normalized semisimple cycle parameter');
        }
        assert.equal(divided.parameter.cycles.length, 1);
        assert.equal(divided.parameter.cycles[0].multiplicity, 2);
        assert(Object.isFrozen(divided.parameter.cycles));
        count++;
      }
    }
  }
  return count;
}

/** Class existence, empty intersection and nonempty theta cancellation remain separate. */
export function verifyRepeatedCycleSpecializations(api: PublicAPI): number {
  let count = 0;
  for (const form of ['sp', 'csp'] as const) {
    const c = repeatedCycleFixtures[2];
    const parameter = repeatedCycleParameter(api, c, form === 'csp');
    const group = api.rootdatum(form, 4);
    const nonempty = api.deligneLusztigExpression(group, repeatedTorusWord(c.torus), parameter);
    const empty = api.deligneLusztigExpression(group, [0, 1], parameter);
    assert.equal(nonempty.terms.length, 4);
    assert.equal(empty.terms.length, 0);
    assert.deepEqual(empty.conditions, nonempty.conditions);
    const eigenvalues = { a: new api.Rational(1, 4), mu: 0 };
    assert.equal(nonempty.specialize({ fieldSize: 3, eigenvalues }).value.toBigInt(), -8n);
    let character = [1, 0];
    if (form === 'csp') {
      character = [...character, 0];
    }
    assert.equal(
      nonempty.specialize({ fieldSize: 3, eigenvalues, character }).value.toBigInt(),
      0n,
    );
    assert.equal(empty.specialize({ fieldSize: 3, eigenvalues }).value.toBigInt(), 0n);
    assert.throws(() => empty.specialize({ fieldSize: 3, eigenvalues: { a: 0, mu: 0 } }), /class/);
    assert.equal(
      nonempty
        .specialize({ fieldSize: 2, eigenvalues: { a: new api.Rational(1, 3), mu: 0 } })
        .value.toBigInt(),
      -4n,
    );
    const base = api.deligneLusztigExpression(
      group,
      [],
      repeatedCycleParameter(api, repeatedCycleFixtures[0], form === 'csp'),
    );
    assert.throws(() => base.specialize({ fieldSize: 2, eigenvalues: { a: 0, mu: 0 } }), /class/);
    if (form === 'csp') {
      const nonsquare = { a: new api.Rational(1, 8), mu: new api.Rational(1, 2) };
      assert.equal(
        nonempty.specialize({ fieldSize: 3, eigenvalues: nonsquare }).value.toBigInt(),
        -8n,
      );
      assert.deepEqual(
        nonempty
          .specialize({ fieldSize: 3, eigenvalues: nonsquare, character: [1, 0, 0] })
          .value.toCanonical(8),
        ['0', '-4', '0', '-4'],
      );
      assert.equal(
        nonempty
          .specialize({ fieldSize: 3, eigenvalues: nonsquare, character: [0, 0, 1] })
          .value.toBigInt(),
        8n,
      );
    }
    count++;
  }
  return count;
}
