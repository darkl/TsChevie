import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as orbit from '../src/unipotent/class-functions/symbolic/WeylExpressionOrbit.js';
import * as field from '../src/unipotent/FiniteField.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  repeatedCycleFixtures,
  repeatedTorusWord,
} from './fixtures/deligne-lusztig-repeated-cycles.ts';
import {
  verifyRepeatedCycleCase,
  repeatedCycleParameter,
  verifyRepeatedCycleRankTwoParity,
  verifyRepeatedCycleGrouping,
  verifyRepeatedCycleSpecializations,
} from './fixtures/verify-deligne-lusztig-repeated-cycles.ts';

for (const form of ['sp', 'csp'] as const) {
  for (const fixture of repeatedCycleFixtures) {
    it(`${form}: ${fixture.name} has full exact coefficients and distinct theta arguments`, () => {
      const expression = verifyRepeatedCycleCase(api, fixture, form);
      expect(expression.terms.length).toBeGreaterThan(0);
    });
  }
}

it('preserves the repeated C2 Green formulas and their exact theta arguments', () => {
  expect(verifyRepeatedCycleRankTwoParity(api)).toBe(8);
});

it('groups Frobenius-conjugate copies before constructing centralizer blocks', () => {
  expect(verifyRepeatedCycleGrouping(api)).toBe(16);
});

it('keeps class existence, empty intersections and theta cancellation distinct', () => {
  expect(verifyRepeatedCycleSpecializations(api)).toBe(2);
});

for (const sign of [1, -1] as const) {
  it(`handles multiplicity twelve with a two-point budget and no full Green table: sign ${sign}`, () => {
    const spies = [
      vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
        throw new Error('A full Green table was built');
      }),
      vi.spyOn(orbit, 'rationalWeylExpressionPoints').mockImplementation(() => {
        throw new Error('A full Weyl orbit was enumerated');
      }),
      vi.spyOn(field, 'finiteField').mockImplementation(() => {
        throw new Error('A field was chosen');
      }),
    ];
    try {
      const one = api.symbolicConstant(1);
      let a = api.symbolicElement('a', { fieldDegree: 1 });
      if (sign === -1) {
        a = api.symbolicElement('a', { fieldDegree: 2, norm: one });
      }
      const parameter: api.SymplecticSemisimpleCycleParameter = {
        kind: 'symplectic',
        stratum: 'semisimple-cycles',
        cycles: [{ length: 1, sign, element: a, multiplicity: 12 }],
      };
      const group = api.rootdatum('sp', 24);
      const word = Array.from({ length: 11 }, (_, index) => index + 1);
      const expression = api.deligneLusztigExpression(group, word, parameter, 2);
      expect(expression.terms).toHaveLength(2);
      expect(expression.conditions).toHaveLength(1);
      const duplicateCopies = {
        ...parameter,
        cycles: Array.from({ length: 12 }, () => ({ ...parameter.cycles[0], multiplicity: 1 })),
      };
      expect(api.deligneLusztigExpression(group, word, duplicateCopies, 2).terms).toEqual(
        expression.terms,
      );
      let expected = new api.LaurentPolynomial([-1]);
      for (let i = 1; i < 12; i++) {
        let constant = 1;
        if (sign === -1 && i % 2 !== 0) {
          constant = -1;
        }
        expected = expected.mul(new api.LaurentPolynomial([1], i).sub(constant));
      }
      expect(expression.terms[0].coefficient.toJSON()).toEqual(expected.toJSON());
      expect(() => api.deligneLusztigExpression(group, word, parameter, 1)).toThrow(/maximumTerms/);
      expect(spies.every((spy) => spy.mock.calls.length === 0)).toBe(true);
    } finally {
      for (const spy of spies) {
        spy.mockRestore();
      }
    }
  });
}

it('validates multiplicities and primitive orbit domains even on empty intersections', () => {
  const one = api.symbolicConstant(1);
  const a = api.symbolicElement('a', { fieldDegree: 2, norm: one });
  const group = api.rootdatum('sp', 4);
  const parameter: api.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [{ length: 1, sign: -1, element: a, multiplicity: 2 }],
  };
  for (const multiplicity of [0, -1, 0.5, NaN, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() =>
      api.deligneLusztigExpression(group, [0, 1], {
        ...parameter,
        cycles: [{ ...parameter.cycles[0], multiplicity }],
      }),
    ).toThrow(/multiplicity/);
  }
  expect(() =>
    api.deligneLusztigExpression(group, [], {
      ...parameter,
      cycles: [{ ...parameter.cycles[0], multiplicity: 3 }],
    }),
  ).toThrow(/rank/);
  expect(() =>
    api.deligneLusztigExpression(group, [], {
      ...parameter,
      cycles: [{ ...parameter.cycles[0], element: api.symbolicElement('a', { fieldDegree: 2 }) }],
    }),
  ).toThrow(/norm/);
  expect(() =>
    api.deligneLusztigExpression(group, [], {
      ...parameter,
      cycles: [{ length: 2, sign: 1, element: a, multiplicity: 1 }],
    }),
  ).toThrow(/collision/);
  expect(() =>
    // @ts-expect-error Nonidentity unipotence is outside the semisimple-cycle API.
    api.deligneLusztigExpression(group, [], { ...parameter, unipotent: 'regular' }),
  ).toThrow(/identity unipotence/);
  expect(() => api.deligneLusztigExpression(api.rootdatum('psp', 4), [], parameter)).toThrow(
    RangeError,
  );
});

for (const form of ['sp', 'csp'] as const) {
  it(`retains the full supplied lattice and identity coset for repeated blocks: ${form}`, () => {
    const group = api.rootdatum(form, 6);
    const change = identity(group.rank).map((row) => [...row]);
    change[0][1] = 2;
    change[1][2] = 1;
    const order = [2, 0, 1];
    const transported = new api.RootDatum(
      multiply(
        order.map((index) => group.simpleroots[index]),
        change,
      ),
      multiply(
        order.map((index) => group.simplecoroots[index]),
        transpose(integerInverse(change)),
      ),
    );
    const coset = api.spets(transported);
    for (const fixture of [repeatedCycleFixtures[4], repeatedCycleFixtures[8]]) {
      const parameter = repeatedCycleParameter(api, fixture, form === 'csp');
      const word = repeatedTorusWord(fixture.torus);
      const expected = api.deligneLusztigExpression(group, word, parameter);
      const actual = api.deligneLusztigExpression(
        coset,
        word.map((index) => order.indexOf(index)),
        parameter,
      );
      expect(actual.group).toBe(transported);
      expect(actual.coset).toBe(coset);
      expect(actual.torus.parent).toBe(coset);
      expect(actual.coordinateWeights).toEqual(multiply(expected.coordinateWeights, change));
      expect(actual.torus.F).toEqual(
        multiply(multiply(integerInverse(change), expected.torus.F), change),
      );
      expect(actual.terms).toEqual(expected.terms);
      expect(actual.conditions).toEqual(expected.conditions);
    }
  });
}
