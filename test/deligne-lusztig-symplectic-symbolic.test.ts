import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { symplecticSymbolicCases } from './fixtures/deligne-lusztig-symplectic.ts';

for (const c of symplecticSymbolicCases) {
  it(`exact formal symplectic expression: ${c.name}`, () => {
    let mu = api.symbolicConstant(1);
    if (c.form === 'csp') {
      mu = api.symbolicElement('mu', { fieldDegree: 1 });
    }
    let parameter: api.SymplecticExpressionParameter = {
      kind: 'symplectic',
      stratum: 'mixed-involution',
    };
    if (c.stratum === 'regular-split') {
      parameter = {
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
      let options: api.SymbolicElementOptions = { fieldDegree: 2 };
      if (c.norm) {
        options = { fieldDegree: 2, norm: mu };
      }
      parameter = {
        kind: 'symplectic',
        stratum: 'quadratic',
        element: api.symbolicElement('a', options),
        multiplier: mu,
        unipotent: c.unipotent,
      };
    }
    const expression = api.deligneLusztigExpression(api.rootdatum(c.form, 4), c.word, parameter);
    const canonical = expression.terms.map((term) => ({
      coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
      argument: term.theta.argument,
    }));
    const order = (
      a: { readonly argument: readonly api.EigenvalueExpression[] },
      b: { readonly argument: readonly api.EigenvalueExpression[] },
    ) => JSON.stringify(a.argument).localeCompare(JSON.stringify(b.argument));
    expect([...canonical].sort(order)).toEqual([...c.terms].sort(order));
    expect(expression.conditions).toEqual(c.conditions);
    expect('fieldSize' in expression).toBe(false);
    if (c.norm && parameter.stratum === 'quadratic') {
      expect(expression.elements).toContain(parameter.element);
      expect(parameter.element.constraints).toHaveLength(1);
      expect(api.symbolicFrobenius(parameter.element).constraints).toEqual(
        parameter.element.constraints,
      );
      expect(api.symbolicFrobenius(parameter.element).expression).toEqual(c.terms[1].argument[0]);
    }
  });
}

it('retains a genuinely variable quadratic field element without inventing a norm constraint', () => {
  const a = api.symbolicElement('a', { fieldDegree: 2 });
  expect(a.field).toEqual({ degree: 2 });
  expect(a.constraints).toEqual([]);
  expect(api.symbolicFrobenius(a).expression).toEqual({
    kind: 'frobenius',
    value: a.expression,
    power: 1,
  });
});
