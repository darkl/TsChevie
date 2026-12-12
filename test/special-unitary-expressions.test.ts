import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifySpecialUnitaryGreen,
  verifySpecialUnitaryTorus,
  verifySpecialUnitarySplitFormula,
  verifySpecialUnitaryObstruction,
} from './fixtures/verify-special-unitary-expressions.ts';

it('keeps the marked (2,3) torus and global determinant in the SU5 lattice', () =>
  verifySpecialUnitaryTorus(api));
it('evaluates one SU6 torus sum on both relative Jordan labels', () =>
  verifySpecialUnitarySplitFormula(api));
it('distinguishes a determinant obstruction, a torus miss and character cancellation', () =>
  verifySpecialUnitaryObstruction(api));

it('matches the ordinary SU4 Green polynomials on each Chevie.jl rational column', () =>
  verifySpecialUnitaryGreen(api));

it('agrees with the embedded rational torus in SU5(3)', () => {
  const G = api.rootdatum('su', 5);
  const f = api.specialUnitaryClassTypes(G).expression([1], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, 28) },
  };
  const s = f.classInfo.representative(options);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, s, 3));
  const latticeCharacter = f.coordinateWeights[1].map((v) => 2 * v);
  const reference = api.deligneLusztigMixedValue(mixed, f.torus, 0, {
    character: latticeCharacter,
  });
  expect(reference.terms).toHaveLength(6);
  expect(f.specialize({ ...options, character: [0, 2] }).value.equals(reference.value)).toBe(true);
});

it('uses the negative permutation even for opposite SU2 weights and the zero SU1 weight', () => {
  const one = api
    .specialUnitaryClassTypes(api.rootdatum('su', 1))
    .expression([], { primary: [{ degree: 1, partition: [1] }] });
  expect(one.coordinateWeights).toEqual([[]]);
  expect(
    one.specialize({ fieldSize: 2, eigenvalues: { x1: 0 }, character: [7] }).value.toString(),
  ).toBe('1');
  const two = api.specialUnitaryClassTypes(api.rootdatum('su', 2), { scope: 'all' });
  const profile = { primary: [{ degree: 1, partition: [1, 1] }] };
  const split = two.expression([], profile);
  const elliptic = two.expression([0], profile);
  expect(split.coordinateWeights).toEqual([[1]]);
  expect(elliptic.coordinateWeights).toEqual([[1], [-1]]);
  expect(split.terms[0].coefficient.equals(new api.LaurentPolynomial([1, 1]))).toBe(true);
  expect(elliptic.terms[0].coefficient.equals(new api.LaurentPolynomial([1, -1]))).toBe(true);
  expect(
    elliptic
      .specialize({ fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 2) }, character: [1, 1] })
      .value.toString(),
  ).toBe('-2');
});

it('checks the lattice and point budget, and derives the determinant from the marked primaries', () => {
  const G = api.rootdatum('su', 4);
  const info = api
    .specialUnitaryClassTypes(G, { scope: 'all' })
    .classInfo({ primary: [{ degree: 2, partition: [2] }] });
  expect(() => api.deligneLusztigExpression(api.rootdatum('u', 4), [], info.parameter)).toThrow(
    /SU/,
  );
  expect(() => api.deligneLusztigExpression(G, [], info.parameter, 3)).toThrow(/maximumTerms/);
  const supplied = {
    ...info.parameter,
    conditions: [],
    determinant: api.symbolicConstant(1).expression,
  };
  const f = api.deligneLusztigExpression(G, [], supplied);
  expect(f.conditions).toEqual(info.parameter.conditions);
  expect(f.determinant).toEqual(info.parameter.determinant);
  expect(() => f.specialize({ fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 8) } })).toThrow(
    /equality|determinant/,
  );
});
