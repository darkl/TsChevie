import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  verifyProjectiveMixedFormula,
  verifyProjectiveReturnFormula,
  verifyProjectiveFormulaLabels,
} from './fixtures/verify-projective-linear-expressions.ts';

it('combines projected mixed contributions and applies the decorated scalar quotient once', () =>
  verifyProjectiveMixedFormula(api));

it('retains the twelve quadratic arguments and agrees with scalar-trivial GL characters', () =>
  verifyProjectiveReturnFormula(api));

it('keeps rational lift labels, impossible strata, torus misses and cancellation distinct', () =>
  verifyProjectiveFormulaLabels(api));

it('preserves a cubic scalar symmetry without multiplying its lift contributions twice', () => {
  const G = api.rootdatum('pgl', 3);
  const catalog = api.projectiveLinearClassTypes(G);
  const f = catalog.expression([0, 1], {
    primary: [{ degree: 3, partition: [1] }],
    scalarOrder: 3,
  });
  expect(f.terms).toHaveLength(3);
  expect(f.terms.every((term) => term.coefficient.equals(1))).toBe(true);
  const first = { fieldSize: 4, eigenvalues: { x1: new api.Rational(1, 9) } };
  const second = { fieldSize: 4, eigenvalues: { x1: new api.Rational(2, 9) } };
  const a = f.specialize(first);
  const b = f.specialize(second);
  expect(a.rationalKey).not.toBe(b.rationalKey);
  expect(a.value.toString()).toBe('3');
  expect(b.value.toString()).toBe('3');
  const coordinates = [
    [1, 0],
    [0, 1],
  ].map((character) => f.specialize({ ...first, character }).terms.map((term) => term.theta));
  for (let t = 0; t < f.terms.length; t++) {
    for (let i = 0; i < G.rank; i++) {
      let image = api.CyclotomicNumber.of(1);
      for (let j = 0; j < G.rank; j++) {
        image = image.mul(coordinates[j][t].pow(4 * f.torus.F[i][j]));
      }
      expect(image.equals(coordinates[i][t])).toBe(true);
    }
  }
  for (const value of [f, f.parameter, f.terms, f.coordinateWeights, f.torusConditions]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
});

it('uses the original projective lattice after a root-frame and integral basis change', () => {
  const G = api.rootdatum('pgl', 4);
  const change = [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 1],
  ];
  const inverse = integerInverse(change);
  const order = [0, 2, 1];
  const moved = new api.RootDatum(
    multiply(
      order.map((i) => G.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => G.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const coset = api.spets(moved);
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1, 1] },
    ],
    scalarOrder: 1,
  };
  const f = api.projectiveLinearClassTypes(G, { scope: 'all' }).expression([0], profile);
  const transported = api
    .projectiveLinearClassTypes(coset, { scope: 'all' })
    .expression([order.indexOf(0)], profile);
  const at = { fieldSize: 5, eigenvalues: { x1: 0, x2: new api.Rational(1, 4) } };
  const character = [1, 2, 3];
  const transportedCharacter = multiply([character], change)[0];
  expect(transported.group).toBe(moved);
  expect(transported.coset).toBe(coset);
  expect(transported.torus.parent).toBe(coset);
  expect(transported.weightFrame).toEqual(multiply(f.weightFrame, change));
  const value = f.specialize({ ...at, character });
  const result = transported.specialize({ ...at, character: transportedCharacter });
  expect(result.rationalKey).toBe(value.rationalKey);
  expect(result.value.equals(value.value)).toBe(true);
});

it('checks the projective lattice, point budget and recomputed class conditions', () => {
  const G = api.rootdatum('pgl', 3);
  const catalog = api.projectiveLinearClassTypes(G);
  const profile = { primary: [{ degree: 3, partition: [1] }], scalarOrder: 1 };
  const f = catalog.expression([0, 1], profile);
  expect(f.terms).toHaveLength(3);
  expect(() => catalog.expression([0, 1], profile, 2)).toThrow(/maximumTerms/);
  expect(() => api.deligneLusztigExpression(api.rootdatum('sl', 3), [0, 1], f.parameter)).toThrow(
    /PGL/,
  );
  const direct = api.deligneLusztigExpression(G, [0, 1], { ...f.parameter, conditions: [] });
  expect(direct.conditions).toEqual(f.conditions);
  expect(() =>
    direct.specialize({
      fieldSize: 4,
      eigenvalues: { x1: new api.Rational(1, 9) },
    }),
  ).toThrow(/scalar/);
  const one = api
    .projectiveLinearClassTypes(api.rootdatum('pgl', 1), { scope: 'all' })
    .expression([], { primary: [{ degree: 1, partition: [1] }], scalarOrder: 1 });
  expect(one.coordinateWeights).toEqual([]);
  expect(one.terms[0].theta.argument).toEqual([]);
  expect(
    one.specialize({ fieldSize: 3, eigenvalues: { x1: 0 }, character: [] }).value.toString(),
  ).toBe('1');
});
