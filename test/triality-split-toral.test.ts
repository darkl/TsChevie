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
  splitToralUnipotent,
  splitToralInvolution,
  splitToralA2,
  splitToralA1Arguments,
  splitToralCubicArguments,
  splitToralRegularArguments,
} from './fixtures/TrialitySplitToralOracle.ts';

const G = a.rootdatum('3D4');
const M = a.q.pow(3).sub(1),
  L = a.q.sub(1);
const theta = { name: 'theta' };

function regularClass() {
  const x = a.symbolicElement('a', { fieldDegree: 3 });
  const y = a.symbolicElement('b', { fieldDegree: 1 });
  const norm = elementProduct([x, a.symbolicFrobenius(x), a.symbolicFrobenius(x, 2)]);
  return {
    kind: 'regular-semisimple' as const,
    torus: a.subspets(G, []),
    coordinates: [
      x,
      a.symbolicFrobenius(x, 2),
      elementProduct([y, elementPower(norm, -1)]),
      a.symbolicFrobenius(x),
    ],
  };
}

function primaryClass(family: 3 | 4 | 5 | 9, label: string, characteristic: number = 0) {
  const z = a.symbolicElement(
    'z',
    family === 9
      ? { fieldDegree: 6, norm: a.symbolicConstant(1), normToDegree: 3 }
      : { fieldDegree: 3 },
  );
  let roots = [2],
    coordinates = [z, a.symbolicFrobenius(z, 2), a.symbolicConstant(1), a.symbolicFrobenius(z)];
  let twist: number[] = [];
  if (family === 4 || family === 9) roots = [2, 10];
  if (family === 3) {
    roots = [0, 1, 3];
    coordinates = [a.symbolicConstant(1), a.symbolicConstant(1), z, a.symbolicConstant(1)];
  }
  if (family === 9) {
    const W = new a.Coxeter(G.W.cartan);
    twist = W.permtoword(a.longestperm(W));
    coordinates[3] = elementPower(a.symbolicFrobenius(z), -1);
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

it('pins [6,0], two primitive source weights, the full relation lattice and twelve rational normalizer actions', () => {
  const f = a.trialitySplitToralCharacterExpression(G, theta, regularClass());
  expect(f.publishedCharacter).toEqual([6, 0]);
  expect(f.sign).toBe(1);
  expect(f.characterWeights).toEqual([
    [1, 0, 0, 0],
    [1, 1, 1, 1],
  ]);
  expect(f.characterCoordinates).toEqual([
    { name: 'theta', coordinate: 0, degree: 3, modulus: M },
    { name: 'theta', coordinate: 1, degree: 1, modulus: L },
  ]);
  expect(characteristicPolynomial(f.torus.F)).toEqual(M.mul(L));
  expect(f.torus.parent).toBe(G);
  expect(f.normalizerActions).toHaveLength(12);
  expect(f.normalizerParameters).toHaveLength(12);
  expect(f.characterConditions).toHaveLength(11);
  expect(f.ambientCharacter([2, 3])).toEqual([5n, 3n, 3n, 3n]);
  expect(f.degree).toEqual(new a.LaurentPolynomial(splitToralUnipotent[0]));
});

it('matches the twelve source [6,0] regular monomials with separately normalized k and l denominators', () => {
  const f = a.trialitySplitToralCharacterExpression(G, theta, regularClass());
  expect(f.terms).toHaveLength(12);
  for (const expected of splitToralRegularArguments) {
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
          const f = a.trialitySplitToralCharacterExpression(input, theta, {
            kind: 'unipotent',
            characteristic,
            label,
          });
          expect(f.terms).toEqual([
            {
              coefficient: new a.LaurentPolynomial(splitToralUnipotent[Math.min(j, 6)]),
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
    const f = a.trialitySplitToralCharacterExpression(G, theta, cl);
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
      expect(term?.coefficient).toEqual(new a.LaurentPolynomial(splitToralInvolution[j]));
    }
  }
});

it('matches the six split-A1-cubed mixed arguments and their return-field Green coefficients', () => {
  for (const [j, label] of ['11,11,11', '2,2,2'].entries()) {
    const cl = primaryClass(3, label);
    const f = a.trialitySplitToralCharacterExpression(G, theta, cl);
    assertSingleVariable(
      f.terms,
      L,
      splitToralA1Arguments.map((pair) => pair.map((x) => [x])),
      j === 0 ? [1n, 0n, 0n, 1n] : [1n],
    );
  }
});

it('matches the ordered split-A2 semisimple and mixed columns in all regimes', () => {
  for (const characteristic of [0, 2, 3])
    for (const [j, label] of ['111', '21', '3'].entries()) {
      const f = a.trialitySplitToralCharacterExpression(
        G,
        theta,
        primaryClass(4, label, characteristic),
      );
      assertSingleVariable(
        f.terms,
        a.q.pow(2).add(a.q).add(1),
        [
          [[1n], []],
          [[-1n], []],
        ],
        splitToralA2[j],
      );
    }
});

it('matches cubic-center mixed arguments with the norm in the base-field slot', () => {
  for (const [j, label] of ['11', '2'].entries()) {
    const f = a.trialitySplitToralCharacterExpression(G, theta, primaryClass(5, label));
    assertSingleVariable(f.terms, M, splitToralCubicArguments, j === 0 ? [1n, 1n] : [1n]);
  }
});

it('separates a valid unitary-A2 torus miss, excluded characters and unsupported class input', () => {
  const f = a.trialitySplitToralCharacterExpression(G, theta, primaryClass(9, '21', 2));
  expect(f.terms).toEqual([]);
  expect(f.contributions).toEqual([]);
  const options = { fieldSize: 4, character: [3, 1], eigenvalues: { z: new a.Rational(1, 13) } };
  expect(f.specialize(options).value.equals(0)).toBe(true);
  expect(() => f.specialize({ ...options, character: [1, 0] })).toThrow(/regular/);
  expect(() => f.specialize({ ...options, eigenvalues: { z: 0 } })).toThrow(/class|regularity/);
  expect(() =>
    a.trialitySplitToralCharacterExpression(G, theta, {
      kind: 'unipotent',
      characteristic: 0,
      label: 'missing',
    }),
  ).toThrow();
  expect(() =>
    a.trialitySplitToralCharacterExpression(new a.RootDatumCoset(G.W, matrixPower(G.F, 3)), theta, {
      kind: 'unipotent',
      characteristic: 0,
      label: '71',
    }),
  ).toThrow(/triality/);
});

it('uses the full finite lattice to reject stabilizers, respects both periods, and keeps the empty q=2 domain explicit', () => {
  const f = a.trialitySplitToralCharacterExpression(G, theta, {
    kind: 'unipotent',
    characteristic: 2,
    label: '62(11)',
  });
  const options = { fieldSize: 4, character: [3, 1], eigenvalues: {} };
  expect(f.specialize(options).value.equals(1)).toBe(true);
  expect(f.specialize({ ...options, character: [66, 4] }).value.equals(1)).toBe(true);
  expect(() => f.specialize({ ...options, character: [1, 0] })).toThrow(/regular/);
  expect(() => f.specialize({ ...options, character: [1] })).toThrow(/two/);
  const even = a.trialitySplitToralCharacterExpression(G, theta, {
    kind: 'unipotent',
    characteristic: 2,
    label: '62(11)',
  });
  for (let k = 0; k < 7; k++)
    expect(() => even.specialize({ fieldSize: 2, character: [k, 0], eigenvalues: {} })).toThrow(
      /regular/,
    );
});

it('specializes a nonzero mixed joint character with a nontrivial base-field parameter', () => {
  const f = a.trialitySplitToralCharacterExpression(G, theta, primaryClass(3, '2,2,2', 2));
  expect(f.terms).toHaveLength(6);
  expect(f.terms.every((t) => t.coefficient.equals(1) && t.theta.argument.length === 2)).toBe(true);
  // Source [3,1]: at q=4, k=3 is trivial on F4*, and l=1 gives three copies
  // of each primitive cubic root, hence -3. Both character coordinates are used.
  expect(
    f
      .specialize({ fieldSize: 4, character: [3, 1], eigenvalues: { z: new a.Rational(1, 3) } })
      .value.equals(-3),
  ).toBe(true);
});
