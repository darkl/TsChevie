import { expect, it } from 'vitest';
import * as a from '../src/index.js';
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
  trialitySplitA2ToralCoefficients,
  trialitySplitA2ToralPhases,
} from './fixtures/TrialityToralOracle.ts';
import {
  phi3SquaredToralUnipotent,
  phi3SquaredToralRegularArguments,
} from './fixtures/TrialityPhi3SquaredToralOracle.ts';

const G = a.rootdatum('3D4'),
  N = a.q.pow(2).add(a.q).add(1);
const theta = { name: 'theta' };

function source(input: a.RootDatumCoset) {
  const T = a.twistings(input, []).find((T) => characteristicPolynomial(T.F).equals(N.pow(2)));
  if (T === undefined) throw new Error('Missing Phi3-squared torus');
  return T;
}

function weights(input: a.RootDatumCoset) {
  const arm = input.W.simpleroots[0],
    x = multiply([arm], input.F)[0],
    y = multiply([arm], matrixPower(input.F, 2))[0];
  return [x.map((v, i) => -v - y[i]), x.map((v, i) => -v + y[i])];
}

// Invert the independently fixed source weights. Doubling clears their index-four lattice;
// the source parameters are x^2,y^2, bijective since Phi3(q) is odd at every q.
// Write x=a^q/a and y=b^q/b: these run over the full norm-one groups without
// introducing a cubic-norm option into the symbolic element API.
function regularClass(input: a.RootDatumCoset = G) {
  const T = source(input),
    w = weights(input),
    step = integerInverse(T.F);
  const B = w.flatMap((row) => [row, multiply([row], step)[0]]),
    inv = inverse(fractions(B));
  const rawX = a.symbolicElement('a', { fieldDegree: 3 }),
    rawY = a.symbolicElement('b', { fieldDegree: 3 });
  const x = elementProduct([a.symbolicFrobenius(rawX), elementPower(rawX, -1)]),
    y = elementProduct([a.symbolicFrobenius(rawY), elementPower(rawY, -1)]);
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
  const z = a.symbolicElement('z', { fieldDegree: 3 });
  return a.trialityJordanClass(G, {
    torus: a.subspets(G, []),
    coordinates: [z, a.symbolicFrobenius(z, 2), a.symbolicConstant(1), a.symbolicFrobenius(z)],
    centralizerRoots: [2, 10],
    characteristic,
    label,
  });
}

it('pins [12,0], both Phi3 periods, the full original lattice and the order-24 rational normalizer', () => {
  const f = a.trialityPhi3SquaredToralCharacterExpression(G, theta, regularClass());
  expect(f.publishedCharacter).toEqual([12, 0]);
  expect(f.sign).toBe(1);
  expect(f.characterWeights).toEqual([
    [0, -1, 0, -1],
    [0, -1, 0, 1],
  ]);
  expect(f.characterCoordinates).toEqual([
    { name: 'theta', coordinate: 0, degree: 3, modulus: N },
    { name: 'theta', coordinate: 1, degree: 3, modulus: N },
  ]);
  expect(characteristicPolynomial(f.torus.F)).toEqual(N.pow(2));
  expect(f.torus.parent).toBe(G);
  expect(f.normalizerActions).toHaveLength(24);
  expect(f.normalizerParameters).toHaveLength(24);
  expect(f.characterConditions).toHaveLength(23);
  expect(f.ambientCharacter([2, 3])).toEqual([0n, -5n, 0n, 1n]);
  expect(f.degree).toEqual(new a.LaurentPolynomial(phi3SquaredToralUnipotent[0]));
});

it('retains the corrected 24 ordered source monomials and the two independent character parameters', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const power of [1, 2]) {
      const input = new a.RootDatumCoset(base.W, matrixPower(base.F, power));
      const f = a.trialityPhi3SquaredToralCharacterExpression(input, theta, regularClass(input));
      expect(f.terms).toHaveLength(24);
      for (const expected of phi3SquaredToralRegularArguments) {
        expect(
          f.terms.some(
            (term) =>
              term.theta.argument.length === 2 &&
              term.theta.argument
                .flatMap(twoParameterPowers)
                .every(
                  (p, i) =>
                    residue(
                      p.sub(new a.LaurentPolynomial(expected[i]).mul(a.q.sub(1)).mul(2)),
                      a.q.pow(3).sub(1),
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
      const f = a.trialityPhi3SquaredToralCharacterExpression(input, theta, {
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
          const f = a.trialityPhi3SquaredToralCharacterExpression(input, theta, {
            kind: 'unipotent',
            characteristic,
            label,
          });
          expect(f.terms).toEqual([
            {
              coefficient: new a.LaurentPolynomial(phi3SquaredToralUnipotent[Math.min(i, 6)]),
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

it('matches all eight corrected source phases on split A2 semisimple and mixed classes in each regime', () => {
  for (const characteristic of [0, 2, 3])
    for (const [i, label] of ['111', '21', '3'].entries()) {
      const cl = mixed(label, characteristic),
        f = a.trialityPhi3SquaredToralCharacterExpression(G, theta, cl);
      expect(f.parameter).toBe(cl);
      expect(f.conditions).toBe(cl.conditions);
      expect(f.terms).toHaveLength(8);
      for (const pair of trialitySplitA2ToralPhases) {
        const term = f.terms.find(
          (t) =>
            t.theta.argument.length === 2 &&
            t.theta.argument.every(
              (arg, j) =>
                residue(singleParameterPower(arg).sub(new a.LaurentPolynomial(pair[j])), N).isZero,
            ),
        );
        expect(term?.coefficient).toEqual(
          new a.LaurentPolynomial(trialitySplitA2ToralCoefficients[i]),
        );
      }
    }
});

it('specializes the independent mixed value at q=2, respects both periods and rejects nonregular parameters', () => {
  const f = a.trialityPhi3SquaredToralCharacterExpression(G, theta, mixed('21', 2));
  const options = { fieldSize: 2, character: [1, 1], eigenvalues: { z: new a.Rational(1, 7) } };
  expect(f.specialize(options).value.equals(-1)).toBe(true);
  expect(f.specialize({ ...options, character: [8, 8] }).value.equals(-1)).toBe(true);
  expect(() => f.specialize({ ...options, character: [1, 0] })).toThrow(/regular/);
  expect(() => f.specialize({ ...options, character: [1] })).toThrow(/two/);
});

it('proves the five odd-q involution torus misses without identifying distinct rational labels', () => {
  for (const cl of a.trialityInvolutionClasses(G)) {
    const f = a.trialityPhi3SquaredToralCharacterExpression(G, theta, cl);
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
  const f = a.trialityPhi3SquaredToralCharacterExpression(G, theta, cl);
  expect(f.terms).toEqual([]);
  expect(() =>
    f.specialize({ fieldSize: 3, character: [1, 1], eigenvalues: { x0: 0, x1: 0, x2: 0, x3: 0 } }),
  ).toThrow(/class|regularity/);
  expect(() =>
    a.trialityPhi3SquaredToralCharacterExpression(G, theta, {
      kind: 'unipotent',
      characteristic: 0,
      label: 'missing',
    }),
  ).toThrow();
  expect(() =>
    a.trialityPhi3SquaredToralCharacterExpression(
      new a.RootDatumCoset(G.W, matrixPower(G.F, 3)),
      theta,
      { kind: 'unipotent', characteristic: 0, label: '71' },
    ),
  ).toThrow(/triality/);
});
