import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { quarticSymbolicCases } from './fixtures/deligne-lusztig-quartic.ts';
import { verifyQuarticSymbolicCase } from './fixtures/verify-deligne-lusztig-quartic.ts';

for (const c of quarticSymbolicCases) {
  for (const raw of [false, true]) {
    it(`regular quartic exact formula: ${c.form} word=${c.word} raw=${raw}`, () => {
      verifyQuarticSymbolicCase(api, c, raw);
    });
  }
}

it('retains the intermediate norm target even when the prescribed value belongs to the base field', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const options = { fieldDegree: 4, norm: mu, normToDegree: 2 };
  const a = api.symbolicElement('a', options);
  expect(a.constraints).toEqual([
    { kind: 'norm', value: a.expression, fromDegree: 4, toDegree: 2, equals: mu.expression },
  ]);
  expect(api.symbolicFrobenius(a).expression).toEqual({
    kind: 'frobenius',
    value: a.expression,
    power: 1,
  });
  const inverse: api.EigenvalueExpression = { kind: 'power', value: a.expression, exponent: -1 };
  expect(api.symbolicFrobenius(a, 2).expression).toEqual({
    kind: 'product',
    factors: [mu.expression, inverse],
  });
  expect(api.symbolicFrobenius(a, 3).expression).toEqual({
    kind: 'product',
    factors: [
      mu.expression,
      { kind: 'power', value: { kind: 'frobenius', value: a.expression, power: 1 }, exponent: -1 },
    ],
  });
  expect(api.symbolicFrobenius(a, 4).expression).toEqual(a.expression);
  expect(api.symbolicFrobenius(a, -1).expression).toEqual(api.symbolicFrobenius(a, 3).expression);
});

it('does not rewrite a free quartic element using a norm it has not been given', () => {
  const a = api.symbolicElement('a', { fieldDegree: 4 });
  expect(a.constraints).toEqual([]);
  expect(api.symbolicFrobenius(a, 2).expression).toEqual({
    kind: 'frobenius',
    value: a.expression,
    power: 2,
  });
});

it('keeps Frobenius of a genuinely quadratic norm value in the quartic arithmetic', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 2 });
  const options = { fieldDegree: 4, norm: mu, normToDegree: 2 };
  const a = api.symbolicElement('a', options);
  const expression = api.symbolicFrobenius(a, 3).expression;
  expect(expression).toEqual({
    kind: 'product',
    factors: [
      { kind: 'frobenius', value: mu.expression, power: 1 },
      { kind: 'power', value: { kind: 'frobenius', value: a.expression, power: 1 }, exponent: -1 },
    ],
  });
});
