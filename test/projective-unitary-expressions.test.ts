import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  verifyProjectiveUnitaryReturnPolynomials,
  verifyProjectiveUnitaryMixedFormula,
  verifyProjectiveUnitaryAllocation,
  verifyProjectiveUnitaryFormulaLabels,
} from './fixtures/verify-projective-unitary-expressions.ts';
it('combines unequal unitary Green contributions and applies the scalar quotient once', () =>
  verifyProjectiveUnitaryMixedFormula(api));
it('projects the six U8 allocations with exact coefficients and scalar-trivial characters', () =>
  verifyProjectiveUnitaryAllocation(api));
it('matches complete stored GL3 and U3 Green coefficient fixtures through projective return blocks', () =>
  verifyProjectiveUnitaryReturnPolynomials(api));
it('distinguishes rational labels, torus misses, absent classes and theta cancellation', () =>
  verifyProjectiveUnitaryFormulaLabels(api));
it('retains cubic inverse Frobenius and checks qF(t)=t in the original projective lattice', () => {
  const catalog = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 3));
  const f = catalog.expression([0], { primary: [{ degree: 3, partition: [1] }], scalarOrder: 3 });
  expect(f.terms.length).toBe(3);
  expect(f.terms.every((t) => t.coefficient.equals(1))).toBe(true);
  const at = { fieldSize: 2, eigenvalues: { x1: new api.Rational(1, 9) } };
  const first = f.specialize(at);
  const second = f.specialize({ fieldSize: 2, eigenvalues: { x1: new api.Rational(2, 9) } });
  expect(first.value.toString()).toBe('3');
  expect(second.value.toString()).toBe('3');
  expect(first.rationalKey).not.toBe(second.rationalKey);
  const coordinateValues = [
    [1, 0],
    [0, 1],
  ].map((character) => f.specialize({ ...at, character }).terms.map((term) => term.theta));
  for (let t = 0; t < f.terms.length; t++) {
    for (let i = 0; i < catalog.rank; i++) {
      let image = api.CyclotomicNumber.of(1);
      for (let j = 0; j < catalog.rank; j++) {
        image = image.mul(coordinateValues[j][t].pow(2 * f.torus.F[i][j]));
      }
      expect(image.equals(coordinateValues[i][t])).toBe(true);
    }
  }
  expect(f.coordinates.map((c) => c.field.degree)).toEqual([6, 6]);
  expect(f.parameter.primary[0].element.constraints).toEqual(
    catalog.classInfo(f.classInfo.profile).parameter.primary[0].element.constraints,
  );
  expect(() => catalog.expression([0], f.classInfo.profile, 2)).toThrow(/maximumTerms/);
});
it('preserves the original projective character lattice under root and integral frame changes', () => {
  const G = api.rootdatum('psu', 4);
  if (!(G instanceof api.RootDatumCoset)) {
    throw new Error('Expected a unitary coset');
  }
  const change = [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 1],
  ];
  const inverse = integerInverse(change);
  const order = [0, 2, 1];
  const moved = new api.RootDatum(
    multiply(
      order.map((i) => G.W.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => G.W.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const coset = api.spets(moved, multiply(multiply(inverse, G.F), change));
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1, 1] },
    ],
    scalarOrder: 1,
  };
  const f = api.projectiveUnitaryClassTypes(G, { scope: 'all' }).expression([1], profile);
  const shifted = api
    .projectiveUnitaryClassTypes(coset, { scope: 'all' })
    .expression([order.indexOf(1)], profile);
  expect(shifted.group).toBe(moved);
  expect(shifted.coset).toBe(coset);
  expect(shifted.weightFrame).toEqual(multiply(f.weightFrame, change));
  const at = { fieldSize: 5, eigenvalues: { x1: 0, x2: new api.Rational(1, 6) } };
  const character = [1, 2, 3];
  const a = f.specialize({ ...at, character });
  const b = shifted.specialize({ ...at, character: multiply([character], change)[0] });
  expect(b.value.equals(a.value)).toBe(true);
  expect(b.rationalKey).toBe(a.rationalKey);
});
it('validates unitary frames and recomputes class constraints for direct public calls', () => {
  const G = api.rootdatum('psu', 3);
  const f = api.projectiveUnitaryClassTypes(G).expression([0], {
    primary: [{ degree: 3, partition: [1] }],
    scalarOrder: 1,
  });
  expect(() => api.deligneLusztigExpression(api.rootdatum('pgl', 3), [0], f.parameter)).toThrow(
    /PGU/,
  );
  const direct = api.deligneLusztigExpression(G, [0], { ...f.parameter, conditions: [] });
  expect(direct.conditions).toEqual(f.conditions);
  expect(() =>
    direct.specialize({ fieldSize: 2, eigenvalues: { x1: new api.Rational(1, 9) } }),
  ).toThrow(/scalar/);
  const identity = api
    .projectiveUnitaryClassTypes(api.rootdatum('psu', 1), { scope: 'all' })
    .expression([], {
      primary: [{ degree: 1, partition: [1] }],
      scalarOrder: 1,
    });
  expect(identity.terms[0].theta.argument).toEqual([]);
  expect(
    identity.specialize({ fieldSize: 2, eigenvalues: { x1: 0 }, character: [] }).value.toString(),
  ).toBe('1');
  for (const value of [f, f.parameter, f.terms, f.torusConditions, f.coordinates]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
});
