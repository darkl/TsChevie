import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { trialityCubicA1AmbientRows } from './fixtures/TrialityCubicA1ClassOracle.ts';

const G = a.rootdatum('3D4');
const labels = ['11', '2'] as const;

function marked(
  input: a.RootDatumCoset,
  nonsplit: boolean,
  label: string,
  characteristic: number,
  changeTorus: boolean = false,
): a.TrialityJordanClass {
  const one = a.symbolicConstant(1);
  const x = a.symbolicElement(
    'x',
    nonsplit ? { fieldDegree: 6, norm: one, normToDegree: 3 } : { fieldDegree: 3 },
  );
  const conjugates = [x, a.symbolicFrobenius(x, 2), a.symbolicFrobenius(x, nonsplit ? 4 : 1)];
  let center = one;
  // In the SC weight basis the central coordinate is the signed norm.
  // Its square equals the product of the three squared outer coordinates.
  if (input.W.rootLattice.quotient.torsion.length !== 0) {
    center = elementProduct(conjugates);
    for (let i = 0; i < conjugates.length; i++) {
      conjugates[i] = elementPower(conjugates[i], 2);
    }
  }
  const point = [conjugates[0], conjugates[1], center, conjugates[2]];
  if (input.phi[0] !== G.phi[0]) [point[1], point[3]] = [point[3], point[1]];
  const W = new a.Coxeter(input.W.cartan);
  const twist = nonsplit ? W.permtoword(a.longestperm(W)) : [];
  return a.trialityJordanClass(input, {
    torus: a.subspets(input, [], changeTorus ? [2, ...twist] : twist),
    coordinates: point,
    centralizerRoots: [2],
    characteristic,
    label,
  });
}

it.each([
  ['3D4.0', 2, 4],
  ['3D4.11', 5, 5],
  ['3D4.13', 3, 3],
] as const)(
  'matches %s rows [1,0..7] against the four ordered cubic-center A1 columns',
  (_, p, field) => {
    for (const nonsplit of [false, true]) {
      for (const [j, label] of labels.entries()) {
        const cl = marked(G, nonsplit, label, p);
        for (const [i, row] of trialityCubicA1AmbientRows.entries()) {
          const f = a.trialityJordanUnipotentValue(G, row.name, cl);
          const polynomial = new a.LaurentPolynomial((nonsplit ? row.nonsplit : row.split)[j]);
          expect(f.publishedCharacter).toEqual([1, i]);
          expect(f.publishedClass).toEqual([nonsplit ? 10 : 5, j]);
          expect(f.character.name).toBe(row.name);
          expect(f.parameter).toBe(cl);
          expect(f.conditions).toBe(cl.conditions);
          expect(f.value).toEqual(new a.RationalLaurentPolynomial(polynomial));
          expect(f.uniformValue).toEqual(f.value);
          expect(f.nonuniformAlmostCharacter.isZero).toBe(true);
          expect(f.nonuniformValue.isZero).toBe(true);
          const x = new a.Rational(1, field ** 3 + (nonsplit ? 1 : -1));
          expect(f.specialize({ fieldSize: field, eigenvalues: { x } })).toBe(
            polynomial.evaluate(field).toBigInt(),
          );
        }
      }
    }
  },
);

it('preserves the A1 mark in both lattices and triality orientations when the containing torus changes', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const nonsplit of [false, true]) {
        for (const changeTorus of [false, true]) {
          const cl = marked(input, nonsplit, '2', 0, changeTorus);
          const f = a.trialityJordanUnipotentValue(input, "phi1,3''", cl);
          expect(f.publishedClass).toEqual([nonsplit ? 10 : 5, 1]);
          expect(f.value.equals(nonsplit ? -1 : 1)).toBe(true);
          const x = new a.Rational(1, nonsplit ? 28 : 26);
          expect(f.specialize({ fieldSize: 3, eigenvalues: { x } })).toBe(nonsplit ? -1n : 1n);
        }
      }
    }
  }
});

it('checks class existence even for a zero row, retaining the norm and exact root stratum', () => {
  const split = a.trialityJordanUnipotentValue(G, '^3D4[1]', marked(G, false, '2', 2));
  expect(split.value.isZero).toBe(true);
  // Every degree-three point at q=2 has norm one, so this A1 stratum is absent.
  expect(() =>
    split.specialize({ fieldSize: 2, eigenvalues: { x: new a.Rational(1, 7) } }),
  ).toThrow(/class/);
  expect(split.specialize({ fieldSize: 4, eigenvalues: { x: new a.Rational(1, 63) } })).toBe(0n);
  const cl = marked(G, true, '2', 2);
  const nonsplit = a.trialityJordanUnipotentValue(G, 'phi2,1', cl);
  expect(nonsplit.value.isZero).toBe(true);
  expect(nonsplit.specialize({ fieldSize: 2, eigenvalues: { x: new a.Rational(1, 9) } })).toBe(0n);
  for (const x of [0, new a.Rational(1, 3), new a.Rational(1, 7)]) {
    expect(() => nonsplit.specialize({ fieldSize: 2, eigenvalues: { x } })).toThrow(/class|norm/);
  }
  expect(() =>
    nonsplit.specialize({ fieldSize: 3, eigenvalues: { x: new a.Rational(1, 28) } }),
  ).toThrow(/characteristic/);
  expect(() => marked(G, true, 'unknown', 2)).toThrow(/unipotent label/);
  expect(() => a.trialityJordanUnipotentValue(G, 'unknown', cl)).toThrow(/unipotent character/);
  expect(() => a.trialityJordanUnipotentValue(a.rootdatum('3D4sc'), 'phi2,1', cl)).toThrow(/owned/);
  expect(() => Reflect.construct(a.TrialityJordanUnipotentValue, [G, 'phi2,1', { ...cl }])).toThrow(
    /owned/,
  );
});
