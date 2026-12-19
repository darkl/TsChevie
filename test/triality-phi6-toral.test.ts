import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import {
  fractions,
  inverse,
  integerInverse,
  multiply,
  matrixPower,
  rationalMultiply,
} from '../src/algebra/Matrix.js';
import { smithNormalForm } from '../src/algebra/IntegerLattice.js';
import { safeNumber } from '../src/algebra/Rational.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import {
  polynomialResidue as residue,
  twoParameterPowers,
  singleParameterPower,
} from './fixtures/TrialityOracleArithmetic.ts';
import { trialityA2OddLabels, trialityA2EvenLabels } from './fixtures/TrialityA2SeriesOracle.ts';
import {
  trialityUnitaryA2ToralCoefficients,
  trialityUnitaryA2ToralPhases,
} from './fixtures/TrialityToralOracle.ts';
import {
  phi6SquaredToralUnipotent,
  phi6SquaredToralRegularArguments,
} from './fixtures/TrialityPhi6SquaredToralOracle.ts';

const G = a.rootdatum('3D4'),
  N = a.q.pow(2).sub(a.q).add(1);
const theta = { name: 'theta' };
const w0 = enumerateWeylGroup(G.W).elements.find((w) => w.word.length === G.W.N);
if (w0 === undefined) throw new Error('Missing longest D4 element');
const negativeWord = w0.word;

function source(input: a.RootDatumCoset) {
  const T = a.twistings(input, []).find((T) => characteristicPolynomial(T.F).equals(N.pow(2)));
  if (T === undefined) throw new Error('Missing Phi6-squared torus');
  return T;
}

function weights(input: a.RootDatumCoset) {
  const arm = input.W.simpleroots[0],
    x = multiply([arm], input.F)[0],
    y = multiply([arm], matrixPower(input.F, 2))[0];
  return [x.map((v, i) => -v - y[i]), x.map((v, i) => -v + y[i])];
}

// Invert the independently fixed source weights. Doubling clears their index-four lattice;
// the source parameters are x^2,y^2, bijective since Phi6(q) is odd at every q.
// Project raw F_(q^6) elements by (q+1)(q^3-1), onto the full Phi6 subgroups.
function regularClass(input: a.RootDatumCoset = G) {
  const T = source(input),
    w = weights(input),
    step = integerInverse(T.F);
  const B = w.flatMap((row) => [row, multiply([row], step)[0]]),
    inv = inverse(fractions(B));
  const rawX = a.symbolicElement('a', { fieldDegree: 6 }),
    rawY = a.symbolicElement('b', { fieldDegree: 6 });
  const project = (raw: a.SymbolicElement) =>
    elementProduct([
      a.symbolicFrobenius(raw, 4),
      a.symbolicFrobenius(raw, 3),
      elementPower(a.symbolicFrobenius(raw), -1),
      elementPower(raw, -1),
    ]);
  const x = project(rawX),
    y = project(rawY);
  const orbit = [x, a.symbolicFrobenius(x), y, a.symbolicFrobenius(y)];
  return {
    kind: 'regular-semisimple' as const,
    torus: T,
    coordinates: inv.map((row) =>
      elementProduct(row.map((p, i) => elementPower(orbit[i], safeNumber(p.mul(2).toBigInt())))),
    ),
  };
}

function mixed(label: string, characteristic: number = 0) {
  const z = a.symbolicElement('z', { fieldDegree: 6 });
  return a.trialityJordanClass(G, {
    torus: a.subspets(G, [], negativeWord),
    coordinates: [
      z,
      a.symbolicFrobenius(z, 2),
      a.symbolicConstant(1),
      elementPower(a.symbolicFrobenius(z), -1),
    ],
    centralizerRoots: [2, 10],
    characteristic,
    label,
  });
}

it('pins [13,0], both Phi6 periods, the full original lattice and the order-24 rational normalizer', () => {
  const f = a.trialityPhi6SquaredToralCharacterExpression(G, theta, regularClass());
  expect(f.publishedCharacter).toEqual([13, 0]);
  expect(f.sign).toBe(1);
  expect(f.characterWeights).toEqual([
    [0, -1, 0, -1],
    [0, -1, 0, 1],
  ]);
  expect(f.characterCoordinates).toEqual([
    { name: 'theta', coordinate: 0, degree: 6, modulus: N },
    { name: 'theta', coordinate: 1, degree: 6, modulus: N },
  ]);
  expect(characteristicPolynomial(f.torus.F)).toEqual(N.pow(2));
  expect(f.torus.parent).toBe(G);
  expect(f.normalizerActions).toHaveLength(24);
  expect(f.normalizerParameters).toHaveLength(24);
  expect(f.characterConditions).toHaveLength(23);
  expect(f.ambientCharacter([2, 3])).toEqual([0n, -5n, 0n, 1n]);
  expect(f.degree).toEqual(new a.LaurentPolynomial(phi6SquaredToralUnipotent[0]));
});

it('retains the corrected 24 ordered source monomials and the two independent character parameters', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const power of [1, 2]) {
      const input = new a.RootDatumCoset(base.W, matrixPower(base.F, power));
      const f = a.trialityPhi6SquaredToralCharacterExpression(input, theta, regularClass(input));
      expect(f.terms).toHaveLength(24);
      for (const expected of phi6SquaredToralRegularArguments) {
        expect(
          f.terms.some(
            (term) =>
              term.theta.argument.length === 2 &&
              term.theta.argument
                .flatMap(twoParameterPowers)
                .every(
                  (p, i) =>
                    residue(
                      p.sub(
                        new a.LaurentPolynomial(expected[i])
                          .mul(a.q.add(1).mul(a.q.pow(3).sub(1)))
                          .mul(2),
                      ),
                      a.q.pow(6).sub(1),
                    ).isZero,
                ) &&
              term.coefficient.equals(1),
          ),
        ).toBe(true);
        expect(f.normalizerParameters).toContainEqual([
          [new a.LaurentPolynomial(expected[0]), new a.LaurentPolynomial(expected[1])],
          [new a.LaurentPolynomial(expected[2]), new a.LaurentPolynomial(expected[3])],
        ]);
      }
    }
  }
});

it('certifies the index-four root lattice while keeping both original isogeny lattices and Frobenius orientations', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const power of [1, 2]) {
      const input = new a.RootDatumCoset(base.W, matrixPower(base.F, power));
      const f = a.trialityPhi6SquaredToralCharacterExpression(input, theta, {
        kind: 'unipotent',
        characteristic: 2,
        label: '62(11)',
      });
      const basis = f.characterWeights.flatMap((w) => [
        w,
        multiply([w], integerInverse(f.torus.F))[0],
      ]);
      const rootBasis = rationalMultiply(
        fractions(basis),
        inverse(fractions(input.W.simpleroots)),
      ).map((row) => row.map((p) => p.toBigInt()));
      expect(smithNormalForm(rootBasis).diagonal.map((row, i) => row[i])).toEqual([1n, 1n, 2n, 2n]);
      expect(f.characterRelations).toEqual(
        f.torus.F.map((row, i) => row.map((x, j) => a.q.mul(x).sub(i === j ? 1 : 0))),
      );
    }
  }
});

it('matches every ordered ambient unipotent coefficient in all source regimes, including both rational marks', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2, 3]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const [i, label] of labels.entries()) {
          const f = a.trialityPhi6SquaredToralCharacterExpression(input, theta, {
            kind: 'unipotent',
            characteristic,
            label,
          });
          expect(f.terms).toEqual([
            {
              coefficient: new a.LaurentPolynomial(phi6SquaredToralUnipotent[Math.min(i, 6)]),
              theta: {
                kind: 'theta',
                argument: [a.symbolicConstant(1).expression, a.symbolicConstant(1).expression],
              },
            },
          ]);
        }
      }
    }
  }
});

it('matches all eight corrected source phases on unitary A2 semisimple and mixed classes in each regime', () => {
  for (const characteristic of [0, 2, 3])
    for (const [i, label] of ['111', '21', '3'].entries()) {
      const cl = mixed(label, characteristic),
        f = a.trialityPhi6SquaredToralCharacterExpression(G, theta, cl);
      expect(f.parameter).toBe(cl);
      expect(f.conditions).toBe(cl.conditions);
      expect(f.terms).toHaveLength(8);
      for (const pair of trialityUnitaryA2ToralPhases) {
        const term = f.terms.find(
          (t) =>
            t.theta.argument.length === 2 &&
            t.theta.argument.every(
              (arg, j) =>
                residue(singleParameterPower(arg).sub(new a.LaurentPolynomial(pair[j])), N).isZero,
            ),
        );
        expect(term?.coefficient).toEqual(
          new a.LaurentPolynomial(trialityUnitaryA2ToralCoefficients[i]),
        );
      }
    }
});

it('specializes the independent mixed value at q=3, respects both periods and rejects nonregular parameters', () => {
  const f = a.trialityPhi6SquaredToralCharacterExpression(G, theta, mixed('21', 0));
  const options = { fieldSize: 3, character: [1, 1], eigenvalues: { z: new a.Rational(1, 7) } };
  expect(f.specialize(options).value.equals(4)).toBe(true);
  expect(f.specialize({ ...options, character: [8, 8] }).value.equals(4)).toBe(true);
  expect(() => f.specialize({ ...options, character: [1, 0] })).toThrow(/regular/);
  expect(() => f.specialize({ ...options, character: [1] })).toThrow(/two/);
});

it('proves the five odd-q involution torus misses without identifying distinct rational labels', () => {
  for (const cl of a.trialityInvolutionClasses(G)) {
    const f = a.trialityPhi6SquaredToralCharacterExpression(G, theta, cl);
    expect(f.parameter).toBe(cl);
    expect(f.terms).toEqual([]);
    expect(f.contributions).toEqual([]);
    expect(f.specialize({ fieldSize: 3, character: [1, 1], eigenvalues: {} }).value.equals(0)).toBe(
      true,
    );
    expect(() => f.specialize({ fieldSize: 3, character: [1, 0], eigenvalues: {} })).toThrow(
      /regular/,
    );
  }
});

it('keeps valid regular torus misses distinct from unsupported labels and impossible specializations', () => {
  const T = a.subspets(G, []);
  const cl = {
    kind: 'regular-semisimple' as const,
    torus: T,
    coordinates: [0, 1, 2, 3].map((i) => a.symbolicElement('x' + i, { fieldDegree: 3 })),
  };
  const f = a.trialityPhi6SquaredToralCharacterExpression(G, theta, cl);
  expect(f.terms).toEqual([]);
  expect(() =>
    f.specialize({ fieldSize: 3, character: [1, 1], eigenvalues: { x0: 0, x1: 0, x2: 0, x3: 0 } }),
  ).toThrow(/class|regularity/);
  expect(() =>
    a.trialityPhi6SquaredToralCharacterExpression(G, theta, {
      kind: 'unipotent',
      characteristic: 0,
      label: 'missing',
    }),
  ).toThrow();
  expect(() =>
    a.trialityPhi6SquaredToralCharacterExpression(
      new a.RootDatumCoset(G.W, matrixPower(G.F, 3)),
      theta,
      { kind: 'unipotent', characteristic: 0, label: '71' },
    ),
  ).toThrow(/triality/);
});

it('keeps the empty q=2 row domain distinct from an available unipotent class', () => {
  const f = a.trialityPhi6SquaredToralCharacterExpression(G, theta, {
    kind: 'unipotent',
    characteristic: 2,
    label: '62(11)',
  });
  expect(f.terms).toHaveLength(1);
  expect(f.terms[0].coefficient.equals(1)).toBe(true);
  // Nine residues cannot have a free orbit under the order-24 rational normalizer.
  for (let k = 0; k < 3; k++)
    for (let l = 0; l < 3; l++) {
      expect(() => f.specialize({ fieldSize: 2, character: [k, l], eigenvalues: {} })).toThrow(
        /regular/,
      );
    }
});
