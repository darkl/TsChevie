import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { primitiveField, digits } from './fixtures/finite-field/FiniteField.ts';
import { determinant, identity, inverse, product } from './fixtures/finite-field/MatrixClasses.ts';

it('preserves both determinant labels of the companion of (t²+1)² over F3 through PSL4', () => {
  const field = primitiveField(3, 1);
  const g = [
    [0, 0, 0, 2],
    [1, 0, 0, 0],
    [0, 1, 0, 1],
    [0, 0, 1, 0],
  ];
  const D = [
    [1, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 2],
  ];
  expect(determinant(g, field)).toBe(1);
  expect(determinant(D, field)).toBe(1);
  expect(product(product(D, g, field), D, field)).toEqual(g.map((row) => row.map(field.neg)));
  const g2 = product(g, g, field),
    g3 = product(g2, g, field),
    u = product(g3, g, field);
  expect(product(product(D, u, field), D, field)).toEqual(u);
  // The companion is cyclic, so its full commutant is F3[g]. Enumerate only 3^4 polynomials.
  const basis = [identity(4), g, g2, g3],
    dets: number[] = [];
  for (let code = 0; code < 81; code++) {
    const coefficients = digits(code, 3, 4);
    const X = g.map((row, i) =>
      row.map((_, j) =>
        coefficients.reduce((sum, c, k) => field.add(sum, field.mul(c, basis[k][i][j])), 0),
      ),
    );
    const det = determinant(X, field);
    if (det !== 0) dets.push(det);
  }
  expect(dets).toHaveLength(72);
  expect(new Set(dets)).toEqual(new Set([1]));
  const b = a.symbolicElement('b', { fieldDegree: 2 });
  const parameter = {
    kind: 'special-linear',
    primary: [{ degree: 2, partition: [2], element: b }],
  } as const;
  for (const power of [0, 1]) {
    const marked = a.determinantOneJordanClass(a.rootdatum('sl', 4), parameter, power);
    expect(marked.unipotentPartition).toEqual([2, 2]);
    expect(marked.splittingIndex.terms).toEqual([
      { order: 1, polynomial: new a.RationalLaurentPolynomial(1) },
      { order: 2, polynomial: new a.RationalLaurentPolynomial(1) },
    ]);
    const value = marked.specialize({ fieldSize: 3, eigenvalues: { b: new a.Rational(1, 4) } });
    expect(value.label).toEqual({ order: 2, power, name: power === 0 ? '11' : '2' });
    expect(value.unipotentLabel).toEqual(value.label);
    expect(value.projectiveLabel).toEqual(value.label);
  }
  expect(() =>
    a
      .determinantOneJordanClass(a.rootdatum('sl', 4), parameter, 2)
      .specialize({ fieldSize: 3, eigenvalues: { b: new a.Rational(1, 4) } }),
  ).toThrow(/label/);
});

it('uses the norm-one determinant group for the SU unipotent-fiber bijection', () => {
  const selected = a
    .specialUnitaryClassTypes(a.rootdatum('su', 4), { scope: 'all' })
    .classInfo({ primary: [{ degree: 1, partition: [4] }] });
  const g = a.determinantOneJordanClass(a.rootdatum('su', 4), selected.parameter, 1);
  expect(g.unipotentPartition).toEqual([4]);
  expect(g.splittingIndex.divisibilitySign).toBe(-1);
  const f = g.specialize({ fieldSize: 5, eigenvalues: { x1: 0 } });
  expect(f.label.order).toBe(2);
  expect(f.unipotentLabel.power).toBe(1);
  expect(f.projectiveLabel.power).toBe(1);
});
