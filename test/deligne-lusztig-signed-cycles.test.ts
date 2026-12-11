import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as orbit from '../src/unipotent/class-functions/symbolic/WeylExpressionOrbit.js';
import { polynomialSymplecticCounts } from './fixtures/SymplecticPolynomialOracle.ts';
import { signedCycleFixtures } from './fixtures/deligne-lusztig-signed-cycles.ts';
import {
  regularCycleParameter,
  verifyRegularCycleFixtures,
  verifyPolynomialCounts,
} from './fixtures/verify-deligne-lusztig-signed-cycles.ts';

it('counts the small symplectic polynomial classes independently of production matching', () => {
  expect(Object.fromEntries(polynomialSymplecticCounts(2, 1, 1))).toEqual({ '|1': 1 });
  expect(Object.fromEntries(polynomialSymplecticCounts(2, 2, 1))).toEqual({ '|2': 1 });
  expect(Object.fromEntries(polynomialSymplecticCounts(2, 3, 1))).toEqual({
    '3|': 1,
    '|3': 1,
    '|2,1': 1,
  });
  expect(Object.fromEntries(polynomialSymplecticCounts(3, 1, 2))).toEqual({ '1|': 1, '|1': 2 });
  expect(Object.fromEntries(polynomialSymplecticCounts(3, 3, 1))).toEqual({
    '2|1': 1,
    '3|': 4,
    '|3': 4,
    '|2,1': 2,
  });
  expect(Object.fromEntries(polynomialSymplecticCounts(3, 3, 2))).toEqual({
    '|2,1': 4,
    '1|1,1': 1,
    '|3': 4,
    '3|': 4,
    '1|2': 2,
  });
  expect(Object.fromEntries(polynomialSymplecticCounts(5, 3, 1))).toEqual({
    '2|1': 8,
    '3|': 20,
    '|2,1': 12,
    '2,1|': 4,
    '|3': 20,
    '1|1,1': 1,
    '1|2': 6,
  });
  expect(Object.fromEntries(polynomialSymplecticCounts(5, 3, 2))).toEqual({
    '|2,1': 18,
    '1|2': 12,
    '1,1|1': 3,
    '|3': 20,
    '3|': 20,
    '2|1': 9,
    '|1,1,1': 1,
    '2,1|': 6,
    '1|1,1': 6,
  });
});

it('returns exact full rank-three theta trees and coefficients through the exported API', () => {
  expect(verifyRegularCycleFixtures(api)).toBe(6);
});

for (const q of [2, 3, 5]) {
  for (const rank of [1, 2, 3]) {
    for (const form of ['sp', 'csp'] as const) {
      it(`matches the independent polynomial count ${form}${2 * rank} q=${q} mu=1`, () => {
        expect(verifyPolynomialCounts(api, q, rank, 1, form)).toBeGreaterThan(0);
      });
    }
    if (q !== 2) {
      it(`matches the independent nonsquare-multiplier count csp${2 * rank} q=${q}`, () => {
        expect(verifyPolynomialCounts(api, q, rank, 2, 'csp')).toBeGreaterThan(0);
      });
    }
  }
}

for (const form of ['sp', 'csp'] as const) {
  it(`matches cycles at rank ten without enumerating the Weyl group: ${form}`, () => {
    const spies = [
      vi.spyOn(orbit, 'rationalWeylExpressionPoints').mockImplementation(() => {
        throw new Error('A full Weyl orbit was enumerated');
      }),
      vi.spyOn(field, 'finiteField').mockImplementation(() => {
        throw new Error('A field was chosen');
      }),
      vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
        throw new Error('A Green table was constructed');
      }),
    ];
    try {
      for (const sign of [1, -1] as const) {
        let word = Array.from({ length: 9 }, (_, i) => i + 1);
        if (sign === -1) {
          word = [0, ...word];
        }
        const parameter = regularCycleParameter(
          api,
          [{ length: 10, sign, name: 'a' }],
          form === 'csp',
        );
        const expression = api.deligneLusztigExpression(
          api.rootdatum(form, 20),
          word,
          parameter,
          20,
        );
        expect(expression.terms).toHaveLength(20);
        expect(expression.conditions).toHaveLength(100);
        expect(() =>
          api.deligneLusztigExpression(api.rootdatum(form, 20), word, parameter, 19),
        ).toThrow(/maximumTerms/);
      }
      expect(spies.every((spy) => spy.mock.calls.length === 0)).toBe(true);
    } finally {
      for (const spy of spies) {
        spy.mockRestore();
      }
    }
  });
  it(`keeps regularity, empty intersections and theta cancellation separate: ${form}`, () => {
    const c = signedCycleFixtures(form === 'csp')[0];
    const parameter = regularCycleParameter(api, c.cycles, form === 'csp');
    const G = api.rootdatum(form, 6);
    const expression = api.deligneLusztigExpression(G, c.word, parameter);
    expect(expression.terms).toHaveLength(8);
    const eigenvalues = { a: new api.Rational(1, 4), b: new api.Rational(1, 26), mu: 0 };
    expect(expression.specialize({ fieldSize: 5, eigenvalues }).value.toBigInt()).toBe(8n);
    let character = [2, 0];
    if (form === 'csp') {
      character = [...character, 0];
    }
    expect(expression.specialize({ fieldSize: 5, eigenvalues, character }).value.toBigInt()).toBe(
      -8n,
    );
    character[0] = 1;
    expect(expression.specialize({ fieldSize: 5, eigenvalues, character }).value.toBigInt()).toBe(
      0n,
    );
    const empty = api.deligneLusztigExpression(G, [], parameter);
    expect(empty.terms).toHaveLength(0);
    expect(empty.conditions).toEqual(expression.conditions);
    expect(empty.specialize({ fieldSize: 5, eigenvalues }).value.toBigInt()).toBe(0n);
    expect(() =>
      empty.specialize({ fieldSize: 3, eigenvalues: { a: 0, b: new api.Rational(1, 10), mu: 0 } }),
    ).toThrow(/regularity/);
  });
}
