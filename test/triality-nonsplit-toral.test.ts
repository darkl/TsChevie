import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { matrixPower } from '../src/algebra/Matrix.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { trialityA2OddLabels, trialityA2EvenLabels } from './fixtures/TrialityA2SeriesOracle.ts';
import {
  polynomialResidue as residue,
  twoParameterPowers,
  singleParameterPower,
} from './fixtures/TrialityOracleArithmetic.ts';
import {
  nonsplitToralUnipotent,
  nonsplitToralInvolution,
  nonsplitToralA2,
  nonsplitToralA1Arguments,
  nonsplitToralCubicArguments,
  nonsplitToralRegularArguments,
} from './fixtures/TrialityNonsplitToralOracle.ts';

const G = a.rootdatum('3D4');
const M = a.q.pow(3).add(1),
  L = a.q.add(1);
const theta = { name: 'theta' };

const W = new a.Coxeter(G.W.cartan);
const negativeWord = W.permtoword(a.longestperm(W));
const negative = a.subspets(G, [], negativeWord);

function regularClass() {
  const x = a.symbolicElement('a', {
    fieldDegree: 6,
    norm: a.symbolicConstant(1),
    normToDegree: 3,
  });
  const y = a.symbolicElement('b', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  const norm = elementProduct([x, a.symbolicFrobenius(x, 2), a.symbolicFrobenius(x, 4)]);
  return {
    kind: 'regular-semisimple' as const,
    torus: negative,
    coordinates: [
      x,
      a.symbolicFrobenius(x, 2),
      elementProduct([y, elementPower(norm, -1)]),
      a.symbolicFrobenius(x, 4),
    ],
  };
}

function primaryClass(family: 4 | 7 | 9 | 10, label: string, characteristic: number = 0) {
  const z = a.symbolicElement(
    'z',
    family === 7
      ? { fieldDegree: 2, norm: a.symbolicConstant(1) }
      : family === 4
        ? { fieldDegree: 3 }
        : { fieldDegree: 6, norm: a.symbolicConstant(1), normToDegree: 3 },
  );
  let roots = [2],
    coordinates = [z, a.symbolicFrobenius(z, 2), a.symbolicConstant(1), a.symbolicFrobenius(z)];
  let twist: number[] = [];
  if (family === 9 || family === 10 || family === 7) {
    twist = [...negativeWord];
    coordinates[3] = a.symbolicFrobenius(z, 4);
  }
  if (family === 4 || family === 9) roots = [2, 10];
  if (family === 7) {
    roots = [0, 1, 3];
    coordinates = [a.symbolicConstant(1), a.symbolicConstant(1), z, a.symbolicConstant(1)];
  }
  return a.trialityJordanClass(G, {
    torus: a.subspets(G, [], twist),
    coordinates,
    centralizerRoots: roots,
    characteristic,
    label,
  });
}

function assertSingleVariable(
  terms: readonly a.DeligneLusztigExpressionTerm[],
  modulus: a.LaurentPolynomial,
  expected: readonly (readonly (readonly bigint[])[])[],
  coefficient: readonly bigint[],
) {
  expect(terms).toHaveLength(expected.length);
  const remaining = [...terms];
  for (const exponents of expected) {
    const i = remaining.findIndex(
      (t) =>
        t.theta.argument.length === 2 &&
        t.theta.argument.every(
          (x, j) =>
            residue(singleParameterPower(x).sub(new a.LaurentPolynomial(exponents[j])), modulus)
              .isZero,
        ),
    );
    expect(i).toBeGreaterThanOrEqual(0);
    const [term] = remaining.splice(i, 1);
    expect(term.coefficient).toEqual(new a.LaurentPolynomial(coefficient));
  }
}

it('pins [15,0], two primitive source weights, the full relation lattice and twelve rational normalizer actions', () => {
  const f = a.trialityNonsplitToralCharacterExpression(G, theta, regularClass());
  expect(f.publishedCharacter).toEqual([15, 0]);
  expect(f.sign).toBe(1);
  expect(f.characterWeights).toEqual([
    [1, 0, 0, 0],
    [1, 1, 1, 1],
  ]);
  expect(f.torus.F).toEqual(G.F.map((row) => row.map((x) => 0 - x)));
  expect(f.characterCoordinates).toEqual([
    { name: 'theta', coordinate: 0, degree: 6, modulus: M },
    { name: 'theta', coordinate: 1, degree: 2, modulus: L },
  ]);
  expect(characteristicPolynomial(f.torus.F)).toEqual(M.mul(L));
  expect(f.torus.parent).toBe(G);
  expect(f.normalizerActions).toHaveLength(12);
  expect(f.normalizerParameters).toHaveLength(12);
  expect(f.characterConditions).toHaveLength(11);
  expect(f.ambientCharacter([2, 3])).toEqual([5n, 3n, 3n, 3n]);
  expect(f.degree).toEqual(new a.LaurentPolynomial(nonsplitToralUnipotent[0]));
});

it('matches the twelve source [15,0] regular monomials with separately normalized k and l denominators', () => {
  const f = a.trialityNonsplitToralCharacterExpression(G, theta, regularClass());
  expect(f.terms).toHaveLength(12);
  for (const expected of nonsplitToralRegularArguments) {
    expect(
      f.terms.some((t) => {
        const p = t.theta.argument.flatMap(twoParameterPowers);
        return (
          p.every(
            (x, i) =>
              residue(x.sub(new a.LaurentPolynomial(expected[i])), i % 2 === 0 ? M : L).isZero,
          ) && t.coefficient.equals(1)
        );
      }),
    ).toBe(true);
    const matrix = [
      [new a.LaurentPolynomial(expected[0]), new a.LaurentPolynomial(expected[1])],
      [new a.LaurentPolynomial(expected[2]), new a.LaurentPolynomial(expected[3])],
    ];
    expect(f.normalizerParameters).toContainEqual(matrix);
  }
});

it('matches every native unipotent coefficient in all regimes, both lattices and triality orientations', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2, 3]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const [j, label] of labels.entries()) {
          const f = a.trialityNonsplitToralCharacterExpression(input, theta, {
            kind: 'unipotent',
            characteristic,
            label,
          });
          expect(f.terms).toEqual([
            {
              coefficient: new a.LaurentPolynomial(nonsplitToralUnipotent[Math.min(j, 6)]),
              theta: {
                kind: 'theta',
                argument: [a.symbolicConstant(1).expression, a.symbolicConstant(1).expression],
              },
            },
          ]);
          expect(f.normalizerActions).toHaveLength(12);
        }
      }
    }
  }
});

it('retains all five ordered involution coefficients and the three distinct theta parity arguments', () => {
  for (const [j, cl] of a.trialityInvolutionClasses(G).entries()) {
    expect(cl.publishedClass).toEqual([2, j]);
    const f = a.trialityNonsplitToralCharacterExpression(G, theta, cl);
    expect(f.parameter).toBe(cl);
    expect(f.conditions).toBe(cl.conditions);
    expect(f.terms).toHaveLength(3);
    for (const [x, y] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
    ] as const) {
      const term = f.terms.find((t) =>
        t.theta.argument.every((v, i) => v.kind === 'constant' && v.value === [x, y][i]),
      );
      expect(term?.coefficient).toEqual(new a.LaurentPolynomial(nonsplitToralInvolution[j]));
    }
  }
});

it('matches the six nonsplit-center A1-cubed mixed arguments and their return-field Green coefficients', () => {
  for (const [j, label] of ['11,11,11', '2,2,2'].entries()) {
    const cl = primaryClass(7, label);
    const f = a.trialityNonsplitToralCharacterExpression(G, theta, cl);
    assertSingleVariable(f.terms, L, nonsplitToralA1Arguments, j === 0 ? [1n, 0n, 0n, -1n] : [1n]);
  }
});

it('matches the ordered unitary-A2 semisimple and mixed columns in all regimes', () => {
  for (const characteristic of [0, 2, 3])
    for (const [j, label] of ['111', '21', '3'].entries()) {
      const f = a.trialityNonsplitToralCharacterExpression(
        G,
        theta,
        primaryClass(9, label, characteristic),
      );
      assertSingleVariable(
        f.terms,
        a.q.pow(2).sub(a.q).add(1),
        [
          [[1n], []],
          [[-1n], []],
        ],
        nonsplitToralA2[j],
      );
    }
});

it('matches cubic-center mixed arguments with the norm in the base-field slot', () => {
  for (const [j, label] of ['11', '2'].entries()) {
    const f = a.trialityNonsplitToralCharacterExpression(G, theta, primaryClass(10, label));
    assertSingleVariable(f.terms, M, nonsplitToralCubicArguments, j === 0 ? [1n, -1n] : [1n]);
  }
});

it('separates a valid split-A2 torus miss, excluded characters and unsupported class input', () => {
  const f = a.trialityNonsplitToralCharacterExpression(G, theta, primaryClass(4, '21', 2));
  expect(f.terms).toEqual([]);
  expect(f.contributions).toEqual([]);
  const options = { fieldSize: 4, character: [5, 1], eigenvalues: { z: new a.Rational(1, 21) } };
  expect(f.specialize(options).value.equals(0)).toBe(true);
  expect(() => f.specialize({ ...options, character: [1, 0] })).toThrow(/regular/);
  expect(() => f.specialize({ ...options, eigenvalues: { z: 0 } })).toThrow(/class|regularity/);
  expect(() =>
    a.trialityNonsplitToralCharacterExpression(G, theta, {
      kind: 'unipotent',
      characteristic: 0,
      label: 'missing',
    }),
  ).toThrow();
  expect(() =>
    a.trialityNonsplitToralCharacterExpression(
      new a.RootDatumCoset(G.W, matrixPower(G.F, 3)),
      theta,
      {
        kind: 'unipotent',
        characteristic: 0,
        label: '71',
      },
    ),
  ).toThrow(/triality/);
});

it('uses the full finite lattice to reject stabilizers, respects both periods, and keeps the empty q=2 domain explicit', () => {
  const f = a.trialityNonsplitToralCharacterExpression(G, theta, {
    kind: 'unipotent',
    characteristic: 2,
    label: '62(11)',
  });
  const options = { fieldSize: 4, character: [5, 1], eigenvalues: {} };
  expect(f.specialize(options).value.equals(1)).toBe(true);
  expect(f.specialize({ ...options, character: [70, 6] }).value.equals(1)).toBe(true);
  expect(() => f.specialize({ ...options, character: [1, 0] })).toThrow(/regular/);
  expect(() => f.specialize({ ...options, character: [1] })).toThrow(/two/);
  const even = a.trialityNonsplitToralCharacterExpression(G, theta, {
    kind: 'unipotent',
    characteristic: 2,
    label: '62(11)',
  });
  // The source even-q character sum gives q(q-2)(q²+2)/12 rows: zero at q=2.
  for (let k = 0; k < 9; k++)
    for (let l = 0; l < 3; l++) {
      expect(() => even.specialize({ fieldSize: 2, character: [k, l], eigenvalues: {} })).toThrow(
        /regular/,
      );
    }
});

it('specializes a nonzero mixed joint character with a nontrivial norm-one base parameter', () => {
  const f = a.trialityNonsplitToralCharacterExpression(G, theta, primaryClass(7, '2,2,2', 2));
  expect(f.terms).toHaveLength(6);
  expect(f.terms.every((t) => t.coefficient.equals(1) && t.theta.argument.length === 2)).toBe(true);
  // 3D4.0.jl, c7,1 (lines 1310–1314): ±l, ±(k+l), ±(k+2l) modulo q+1.
  // At q=4 and (k,l)=(5,1) these are ±1 twice and ±2 once.
  const r5 = a.CyclotomicNumber.rootOfUnity(5);
  const result = f.specialize({
    fieldSize: 4,
    character: [5, 1],
    eigenvalues: { z: new a.Rational(1, 5) },
  });
  expect(result.terms).toHaveLength(6);
  for (const exponent of [1, -1, 2, -2]) {
    const matches = result.terms.filter((t) => t.theta.equals(r5.pow(exponent)));
    expect(matches).toHaveLength(Math.abs(exponent) === 1 ? 2 : 1);
  }
  expect(result.value.equals(r5.add(r5.pow(-1)).sub(1))).toBe(true);
});
