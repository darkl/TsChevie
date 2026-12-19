import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import { trialityA2AmbientRows } from './fixtures/TrialityA2ClassOracle.ts';

const G = a.rootdatum('3D4');
const labels = ['111', '21', '3'] as const;

function marked(
  input: a.RootDatumCoset,
  unitary: boolean,
  label: string,
  characteristic: number,
  changeTorus: boolean = false,
): a.TrialityJordanClass {
  const one = a.symbolicConstant(1);
  const x = a.symbolicElement(
    'x',
    unitary ? { fieldDegree: 6, norm: one, normToDegree: 3 } : { fieldDegree: 3 },
  );
  // The central root imposes x^Phi3=1 or x^Phi6=1. On this locus the SC mark
  // maps to the adjoint parameter x², with x^(q^3)=x^-1 in the unitary case.
  const point = [x, a.symbolicFrobenius(x, 2), one, a.symbolicFrobenius(x, unitary ? 4 : 1)];
  if (input.phi[0] !== G.phi[0]) [point[1], point[3]] = [point[3], point[1]];
  const W = new a.Coxeter(input.W.cartan);
  const twist = unitary ? W.permtoword(a.longestperm(W)) : [];
  return a.trialityJordanClass(input, {
    torus: a.subspets(input, [], changeTorus ? [2, ...twist] : twist),
    coordinates: point,
    centralizerRoots: [2, 10],
    characteristic,
    label,
  });
}

it.each([
  ['3D4.0', 2],
  ['3D4.11', 5],
  ['3D4.13', 3],
] as const)('matches %s rows [1,0..7] against the six ordered A2 columns', (_, p) => {
  for (const unitary of [false, true]) {
    for (const [j, label] of labels.entries()) {
      const cl = marked(G, unitary, label, p);
      for (const [i, row] of trialityA2AmbientRows.entries()) {
        const f = a.trialityJordanUnipotentValue(G, row.name, cl);
        const polynomial = new a.LaurentPolynomial((unitary ? row.unitary : row.split)[j]);
        expect(f.publishedCharacter).toEqual([1, i]);
        expect(f.publishedClass).toEqual([unitary ? 9 : 4, j]);
        expect(f.character.name).toBe(row.name);
        expect(f.parameter).toBe(cl);
        expect(f.conditions).toBe(cl.conditions);
        expect(f.value).toEqual(new a.RationalLaurentPolynomial(polynomial));
        expect(f.uniformValue).toEqual(f.value);
        expect(f.nonuniformAlmostCharacter.isZero).toBe(true);
        expect(f.nonuniformValue.isZero).toBe(true);
        const x = new a.Rational(1, p * p + (unitary ? -p : p) + 1);
        expect(f.specialize({ fieldSize: p, eigenvalues: { x } })).toBe(
          polynomial.evaluate(p).toBigInt(),
        );
      }
    }
  }
});

it('keeps both marks under inverse triality, the SC lift and a different containing torus', () => {
  const sc = a.rootdatum('3D4sc');
  const input = new a.RootDatumCoset(sc.W, matrixPower(sc.F, 2));
  for (const unitary of [false, true]) {
    for (const changeTorus of [false, true]) {
      const cl = marked(input, unitary, '21', 0, changeTorus);
      const f = a.trialityJordanUnipotentValue(input, '^3D4[1]', cl);
      expect(f.publishedClass).toEqual([unitary ? 9 : 4, 1]);
      expect(f.value.equals(unitary ? a.q : a.q.neg().add(1))).toBe(true);
      const x = new a.Rational(1, unitary ? 7 : 13);
      expect(f.specialize({ fieldSize: 3, eigenvalues: { x } })).toBe(unitary ? 3n : -2n);
    }
  }
});

it('checks the actual A2 stratum even for a vanishing row and rejects uncertified inputs', () => {
  const cl = marked(G, true, '21', 2);
  const f = a.trialityJordanUnipotentValue(G, 'phi2,1', cl);
  expect(f.value.isZero).toBe(true);
  expect(f.specialize({ fieldSize: 2, eigenvalues: { x: new a.Rational(1, 3) } })).toBe(0n);
  // The intermediate norm is one for order nine, but the Phi6 root condition fails.
  for (const x of [0, new a.Rational(1, 9)]) {
    expect(() => f.specialize({ fieldSize: 2, eigenvalues: { x } })).toThrow(/class/);
  }
  expect(() => f.specialize({ fieldSize: 3, eigenvalues: { x: new a.Rational(1, 7) } })).toThrow(
    /characteristic/,
  );
  expect(() => marked(G, true, 'unknown', 2)).toThrow(/unipotent label/);
  expect(() => a.trialityJordanUnipotentValue(a.rootdatum('3D4sc'), 'phi2,1', cl)).toThrow(/owned/);
  expect(() => Reflect.construct(a.TrialityJordanUnipotentValue, [G, 'phi2,1', { ...cl }])).toThrow(
    /owned/,
  );
});

it('keeps the cubic-center A1 stratum distinct from A2 even when its row vanishes', () => {
  const x = a.symbolicElement('x', { fieldDegree: 3 });
  const cl = a.trialityJordanClass(G, {
    torus: a.subspets(G, []),
    coordinates: [x, a.symbolicFrobenius(x, 2), a.symbolicConstant(1), a.symbolicFrobenius(x)],
    centralizerRoots: [2],
    characteristic: 0,
    label: '2',
  });
  const f = a.trialityJordanUnipotentValue(G, 'phi1,6', cl);
  expect(f.publishedClass).toEqual([5, 1]);
  expect(f.value.isZero).toBe(true);
  expect(f.specialize({ fieldSize: 3, eigenvalues: { x: new a.Rational(1, 26) } })).toBe(0n);
  expect(() => f.specialize({ fieldSize: 3, eigenvalues: { x: new a.Rational(1, 13) } })).toThrow(
    /class/,
  );
});
