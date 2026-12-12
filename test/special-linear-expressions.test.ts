import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifySplitLinearFormula,
  verifySpecialLinearObstruction,
  verifySpecialLinearGreen,
} from './fixtures/verify-special-linear-expressions.ts';

it('retains all twelve marked SL6 arguments on both determinant labels', () =>
  verifySplitLinearFormula(api));

it('separates torus misses, cancellation and determinant obstructions', () =>
  verifySpecialLinearObstruction(api));

it('matches the ordinary Green rows on the split SL4 rational columns', () =>
  verifySpecialLinearGreen(api));

it('uses the return fields of the linear centralizer blocks independently', () => {
  const catalog = api.specialLinearClassTypes(api.rootdatum('sl', 6), { scope: 'all' });
  for (const [left, right, coefficient] of [
    [[1, 1], [2], [1, -1]],
    [[2], [1, 1], [1, 0, 1]],
    [
      [1, 1],
      [1, 1],
      [1, -1, 1, -1],
    ],
  ] as const) {
    const formula = catalog.expression(
      [0, 2, 4],
      [
        { degree: 1, partition: left },
        { degree: 2, partition: right },
      ],
    );
    expect(formula.terms).toHaveLength(12);
    const expected = new api.LaurentPolynomial(coefficient);
    expect(formula.terms.every((t) => t.coefficient.equals(expected))).toBe(true);
  }
});

it('agrees with direct torus intersection on the original SL5(3) character lattice', () => {
  const G = api.rootdatum('sl', 5);
  const f = api.specialLinearClassTypes(G).expression([0, 2, 3], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, 26) },
  };
  const s = f.classInfo.representative(options);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, s, 3));
  const reference = api.deligneLusztigMixedValue(mixed, f.torus, 0, {
    character: f.coordinateWeights[1].map((v) => 2 * v),
  });
  expect(reference.terms).toHaveLength(6);
  expect(f.specialize({ ...options, character: [0, 2] }).value.equals(reference.value)).toBe(true);
});

it('uses positive permutations on opposite SL2 weights and the zero SL1 weight', () => {
  const one = api
    .specialLinearClassTypes(api.rootdatum('sl', 1))
    .expression([], [{ degree: 1, partition: [1] }]);
  expect(one.coordinateWeights).toEqual([[]]);
  expect(
    one.specialize({ fieldSize: 3, eigenvalues: { x1: 0 }, character: [3] }).value.toString(),
  ).toBe('1');
  const two = api.specialLinearClassTypes(api.rootdatum('sl', 2), { scope: 'all' });
  const profile = [{ degree: 1, partition: [1, 1] }];
  expect(two.expression([], profile).coordinateWeights).toEqual([[1], [-1]]);
  expect(two.expression([0], profile).coordinateWeights).toEqual([[1]]);
});

it('rechecks the SL lattice, point budget and determinant on direct input', () => {
  const G = api.rootdatum('sl', 6);
  const { parameter } = api.specialLinearClassTypes(G, { scope: 'all' }).classInfo([
    { degree: 1, partition: [2] },
    { degree: 2, partition: [2] },
  ]);
  const word = [0, 2, 4];
  expect(() => api.deligneLusztigExpression(api.rootdatum('gl', 6), word, parameter)).toThrow(/SL/);
  expect(() => api.deligneLusztigExpression(G, word, parameter, 11)).toThrow(/maximumTerms/);
  const direct = api.deligneLusztigExpression(G, word, {
    ...parameter,
    determinant: api.symbolicConstant(1).expression,
    conditions: [],
  });
  expect(direct.conditions).toEqual(parameter.conditions);
  expect(direct.determinant).toEqual(parameter.determinant);
  expect(() =>
    direct.specialize({ fieldSize: 7, eigenvalues: { x1: 0, x2: new api.Rational(1, 48) } }),
  ).toThrow(/equality|determinant/);
});
