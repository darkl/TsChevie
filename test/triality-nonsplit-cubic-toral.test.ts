import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { bigMultiply, matrixPower, multiply } from '../src/algebra/Matrix.js';
import { lcm } from '../src/algebra/Rational.js';
import { smithNormalForm } from '../src/algebra/IntegerLattice.js';
import { reflectionWord } from '../src/rootdata/semisimple/geometric/SemisimpleWeyl.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { trialityA2OddLabels, trialityA2EvenLabels } from './fixtures/TrialityA2SeriesOracle.ts';
import {
  polynomialResidue as residue,
  singleParameterPower as power,
} from './fixtures/TrialityOracleArithmetic.ts';
import {
  nonsplitCubicToralUnipotent,
  nonsplitCubicToralInvolution,
  nonsplitCubicToralSplitA1,
  nonsplitCubicToralUnitaryA2,
  nonsplitCubicToralCubicA1,
  nonsplitCubicToralRegularPowers,
} from './fixtures/TrialityNonsplitCubicToralOracle.ts';

const G = a.rootdatum('3D4');
const N = a.q.pow(3).add(1).mul(a.q.sub(1));
const theta = { name: 'theta' };

function negative(input: a.RootDatumCoset) {
  const W = new a.Coxeter(input.W.cartan);
  return a.subspets(input, [], W.permtoword(a.longestperm(W)));
}

function primaryClass(family: 3 | 4 | 5 | 9 | 10, label: string, characteristic: number = 0) {
  const nonsplit = family === 9 || family === 10;
  const z = a.symbolicElement(
    'z',
    nonsplit
      ? { fieldDegree: 6, norm: a.symbolicConstant(1), normToDegree: 3 }
      : { fieldDegree: 3 },
  );
  let coordinates: readonly a.SymbolicElement[] = [
    z,
    a.symbolicFrobenius(z, 2),
    a.symbolicConstant(1),
    elementPower(a.symbolicFrobenius(z), nonsplit ? -1 : 1),
  ];
  let roots = [2];
  if (family === 4 || family === 9) roots = [2, 10];
  if (family === 3) {
    roots = [0, 1, 3];
    coordinates = [a.symbolicConstant(1), a.symbolicConstant(1), z, a.symbolicConstant(1)];
  }
  return a.trialityJordanClass(G, {
    torus: nonsplit ? negative(G) : a.subspets(G, []),
    coordinates,
    centralizerRoots: roots,
    characteristic,
    label,
  });
}

// Direct inverse-basis chart: z^(q^2-q), z^(1-q), z^(-Phi6), z^(q^2-q^3).
function regularClass() {
  const z = a.symbolicElement('z', { fieldDegree: 6 });
  const f1 = a.symbolicFrobenius(z),
    f2 = a.symbolicFrobenius(z, 2),
    f3 = a.symbolicFrobenius(z, 3);
  return {
    kind: 'regular-semisimple' as const,
    torus: a.subspets(G, [], [...reflectionWord(G.W, 11), ...negative(G).twistWord]),
    coordinates: [
      elementProduct([f2, elementPower(f1, -1)]),
      elementProduct([z, elementPower(f1, -1)]),
      elementProduct([f1, elementPower(z, -1), elementPower(f2, -1)]),
      elementProduct([f2, elementPower(f3, -1)]),
    ],
  };
}

function assertPhases(
  terms: readonly a.DeligneLusztigExpressionTerm[],
  modulus: a.LaurentPolynomial,
  expected: readonly (readonly bigint[])[],
  coefficient: readonly bigint[],
) {
  expect(terms).toHaveLength(expected.length);
  const available = [...terms];
  for (const coefficients of expected) {
    const exponent = new a.LaurentPolynomial(coefficients);
    const index = available.findIndex(
      (term) => residue(power(term.theta.argument[0]).sub(exponent), modulus).isZero,
    );
    expect(index).toBeGreaterThanOrEqual(0);
    const [term] = available.splice(index, 1);
    expect(term.theta.argument).toHaveLength(1);
    expect(term.coefficient).toEqual(new a.LaurentPolynomial(coefficient));
  }
}

it('pins [11,0], its primitive dual pairing, full negative Frobenius and rational normalizer', () => {
  const f = a.trialityNonsplitCubicToralCharacterExpression(G, theta, regularClass());
  expect(f.publishedCharacter).toEqual([11, 0]);
  expect(f.characterWeight).toEqual([-1, 0, -1, 0]);
  expect(f.characterCoordinates).toEqual([{ name: 'theta', coordinate: 0, degree: 6, modulus: N }]);
  expect(f.characterConditions).toEqual([
    { kind: 'not-divisible', coordinate: 0, divisor: a.q.sub(1) },
    { kind: 'not-divisible', coordinate: 0, divisor: a.q.pow(3).add(1) },
    { kind: 'not-self-inverse', coordinate: 0, modulus: N },
  ]);
  expect(f.normalizerActions).toHaveLength(4);
  for (const p of nonsplitCubicToralRegularPowers)
    expect(f.normalizerPowers).toContainEqual(new a.LaurentPolynomial(p));
  expect(f.normalizerPowers).toHaveLength(4);
  expect(f.torus.parent).toBe(G);
  expect(characteristicPolynomial(f.torus.F)).toEqual(N);
  const positive = a.trialityCubicToralCharacterExpression(G, theta, {
    kind: 'unipotent',
    characteristic: 0,
    label: '71',
  });
  expect(f.torus.F).toEqual(positive.torus.F.map((row) => row.map((x) => 0 - x)));
  expect(f.sign).toBe(-1);
  expect(f.degree).toEqual(new a.LaurentPolynomial(nonsplitCubicToralUnipotent[0]));
  expect(f.ambientCharacter(3)).toEqual([-3n, 0n, -3n, 0n]);
  assertPhases(f.terms, N, nonsplitCubicToralRegularPowers, [-1n]);
});

it('matches every native unipotent coefficient in all reference regimes, both lattices and orientations', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2, 3]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const [j, label] of labels.entries()) {
          const f = a.trialityNonsplitCubicToralCharacterExpression(input, theta, {
            kind: 'unipotent',
            characteristic,
            label,
          });
          expect(f.terms).toEqual([
            {
              coefficient: new a.LaurentPolynomial(nonsplitCubicToralUnipotent[Math.min(j, 6)]),
              theta: { kind: 'theta', argument: [a.symbolicConstant(1).expression] },
            },
          ]);
        }
      }
    }
  }
});

it('retains the five ordered involution coefficients and the separate theta(-1) phase', () => {
  for (const [j, cl] of a.trialityInvolutionClasses(G).entries()) {
    const f = a.trialityNonsplitCubicToralCharacterExpression(G, theta, cl);
    expect(
      f.terms.reduce((sum, term) => sum.add(term.coefficient), a.LaurentPolynomial.of(0)),
    ).toEqual(new a.LaurentPolynomial(nonsplitCubicToralInvolution[j]));
    expect(
      f.terms.every(
        (term) => term.theta.argument[0].kind === 'constant' && term.theta.argument[0].value === -1,
      ),
    ).toBe(true);
  }
});

it('compares independently stored split-A1, unitary-A2 and cubic-center mixed coefficients and generators', () => {
  for (const characteristic of [0, 2, 3]) {
    for (const family of [3, 9, 10] as const) {
      const labels =
        family === 3 ? ['11,11,11', '2,2,2'] : family === 9 ? ['111', '21', '3'] : ['11', '2'];
      const coefficients =
        family === 3
          ? nonsplitCubicToralSplitA1
          : family === 9
            ? nonsplitCubicToralUnitaryA2
            : nonsplitCubicToralCubicA1;
      const modulus =
        family === 3 ? a.q.sub(1) : family === 9 ? a.q.pow(2).sub(a.q).add(1) : a.q.pow(3).add(1);
      for (const [j, label] of labels.entries()) {
        const cl = primaryClass(family, label, characteristic);
        const f = a.trialityNonsplitCubicToralCharacterExpression(G, theta, cl);
        expect(f.parameter).toBe(cl);
        expect(f.conditions).toBe(cl.conditions);
        assertPhases(f.terms, modulus, [[1n], [-1n]], coefficients[j]);
      }
    }
  }
});

it('preserves native simply connected A1-cubed labels and the original Green-isogeny frame', () => {
  const base = a.rootdatum('3D4sc');
  for (const F of [base.F, matrixPower(base.F, 2)]) {
    const input = new a.RootDatumCoset(base.W, F);
    for (const nonsplit of [false, true]) {
      const z = a.symbolicElement(
        'z',
        nonsplit ? { fieldDegree: 2, norm: a.symbolicConstant(1) } : { fieldDegree: 1 },
      );
      for (const characteristic of [0, 2]) {
        for (const [j, label] of ['11,11,11', '2,2,2'].entries()) {
          const cl = a.trialityJordanClass(input, {
            torus: nonsplit ? negative(input) : a.subspets(input, []),
            coordinates: [z, z, elementPower(z, 2), z],
            centralizerRoots: [0, 1, 3],
            characteristic,
            label,
          });
          const f = a.trialityNonsplitCubicToralCharacterExpression(input, theta, cl);
          expect(cl.greenTransport?.source).toBe(cl.centralizer);
          expect(f.parameter).toBe(cl);
          if (nonsplit) expect(f.contributions).toEqual([]);
          else assertPhases(f.terms, a.q.sub(1), [[1n], [-1n]], nonsplitCubicToralSplitA1[j]);
        }
      }
    }
  }
});

it('distinguishes a valid split-A2 torus miss from impossible classes and excluded character labels', () => {
  const f = a.trialityNonsplitCubicToralCharacterExpression(G, theta, primaryClass(4, '21'));
  expect(f.contributions).toEqual([]);
  expect(f.terms).toEqual([]);
  const options = { fieldSize: 3, character: [1], eigenvalues: { z: new a.Rational(1, 13) } };
  expect(f.specialize(options).value.equals(0)).toBe(true);
  expect(() => f.specialize({ ...options, eigenvalues: { z: 0 } })).toThrow(/class|regularity/);
  for (const k of [0, 2, 28, 56])
    expect(() => f.specialize({ ...options, character: [k] })).toThrow(/regular/);
  expect(() => f.specialize({ ...options, character: [] })).toThrow(/exponent/);
  const cubicMiss = a.trialityNonsplitCubicToralCharacterExpression(G, theta, primaryClass(5, '2'));
  expect(cubicMiss.contributions).toEqual([]);
  expect(
    cubicMiss
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { z: new a.Rational(1, 26) } })
      .value.equals(0),
  ).toBe(true);
});

it('keeps a regular Phi12 class miss separate from the absence of the character family at q=2', () => {
  const z = a.symbolicElement('z', { fieldDegree: 12 });
  const source = a.trialityToralCharacterExpression(
    G,
    { family: 'phi12', name: 'theta' },
    { kind: 'phi12', element: z },
  );
  const f = a.trialityNonsplitCubicToralCharacterExpression(G, theta, {
    kind: 'regular-semisimple',
    torus: source.torus,
    coordinates: source.torusPoint(z),
  });
  expect(f.terms).toEqual([]);
  expect(
    f
      .specialize({ fieldSize: 3, character: [1], eigenvalues: { z: new a.Rational(1, 73) } })
      .value.equals(0),
  ).toBe(true);
  expect(() =>
    f.specialize({ fieldSize: 2, character: [1], eigenvalues: { z: new a.Rational(1, 13) } }),
  ).toThrow(/regular/);
});

it('checks every residue against the separate exclusions, including the empty q=2 domain', () => {
  for (const [q, count] of [
    [2, 0],
    [3, 7],
    [4, 32],
  ] as const) {
    const f = a.trialityNonsplitCubicToralCharacterExpression(G, theta, {
      kind: 'unipotent',
      characteristic: q === 3 ? 0 : 2,
      label: q === 3 ? '71' : '62(11)',
    });
    const n = (q ** 3 + 1) * (q - 1);
    let regular = 0;
    for (let k = 0; k < n; k++) {
      const options = { fieldSize: q, character: [k], eigenvalues: {} };
      if (k % (q - 1) === 0 || k % (q ** 3 + 1) === 0 || (2 * k) % n === 0)
        expect(() => f.specialize(options)).toThrow(/regular/);
      else {
        expect(f.specialize(options).value.equals(-1)).toBe(true);
        regular++;
      }
    }
    expect(regular).toBe(4 * count);
  }
});

it('specializes the marked period exactly for odd and even fields and nonprimitive regular parameters', () => {
  const f = a.trialityNonsplitCubicToralCharacterExpression(G, theta, regularClass());
  for (const q of [3, 4]) {
    const n = (q ** 3 + 1) * (q - 1),
      root = a.CyclotomicNumber.rootOfUnity(n);
    const expected = [1, -1, q ** 3, -(q ** 3)].reduce(
      (sum, p) => sum.sub(root.pow(p)),
      a.CyclotomicNumber.of(0),
    );
    expect(
      f
        .specialize({ fieldSize: q, character: [1], eigenvalues: { z: new a.Rational(1, n) } })
        .value.equals(expected),
    ).toBe(true);
  }
  const options = { fieldSize: 3, character: [7], eigenvalues: { z: new a.Rational(1, 56) } };
  const value = f.specialize(options).value;
  expect(value.equals(0)).toBe(true);
  expect(f.terms).toHaveLength(4);
  for (const k of [7, -7, 7 * 27, -7 * 27, 63])
    expect(f.specialize({ ...options, character: [k] }).value.equals(value)).toBe(true);
});

it('retains four distinct transports under a conjugate torus frame', () => {
  const parameter = regularClass(),
    reflection = G.W.reflectionMatrices[0];
  const torus = a.subspets(G, [], [0, ...parameter.torus.twistWord, G.frobeniusRoot(0)]);
  expect(torus.F).toEqual(multiply(multiply(reflection, parameter.torus.F), reflection));
  const coordinates = reflection.map((row) =>
    elementProduct(parameter.coordinates.map((x, i) => elementPower(x, row[i]))),
  );
  const f = a.trialityNonsplitCubicToralCharacterExpression(G, theta, {
    kind: 'regular-semisimple',
    torus,
    coordinates,
  });
  assertPhases(f.terms, N, nonsplitCubicToralRegularPowers, [-1n]);
});

it('certifies the full cyclic character module on both native lattices and a paired shear', () => {
  const base = a.rootdatum('3D4sc');
  const W = new a.RootDatum(
    base.W.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
    base.W.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
  );
  for (const input of [G, base, a.spets(W, [1, 3, 2, 0])]) {
    const f = a.trialityNonsplitCubicToralCharacterExpression(input, theta, {
      kind: 'unipotent',
      characteristic: 0,
      label: '71',
    });
    expect(f.coset).toBe(input);
    for (const q of [2, 3, 4, 5]) {
      const smith = smithNormalForm(
        f.torus.F.map((row, i) => row.map((x, j) => BigInt(q * x - (i === j ? 1 : 0)))),
      );
      const image = bigMultiply([f.ambientCharacter(1)], smith.right)[0];
      expect(
        image.reduce(
          (order, x, i) => lcm(order, new a.Rational(x, smith.diagonal[i][i]).denominator),
          1n,
        ),
      ).toBe(BigInt((q ** 3 + 1) * (q - 1)));
    }
  }
});

it('rejects unsupported labels, owners and class kinds before returning a zero', () => {
  expect(() =>
    a.trialityNonsplitCubicToralCharacterExpression(G, theta, {
      kind: 'unipotent',
      characteristic: 2,
      label: '71',
    }),
  ).toThrow(/label/);
  expect(() =>
    a.trialityNonsplitCubicToralCharacterExpression(
      a.rootdatum('3D4'),
      theta,
      primaryClass(9, '21'),
    ),
  ).toThrow(/owner/);
  expect(() =>
    a.trialityNonsplitCubicToralCharacterExpression(a.spets(G.W), theta, regularClass()),
  ).toThrow(/triality/);
  expect(() =>
    a.trialityNonsplitCubicToralCharacterExpression(G, { name: 'bad name' }, regularClass()),
  ).toThrow(/identifier/);
  const unknown: unknown = { kind: 'unknown' };
  expect(() => {
    const result: unknown = Reflect.construct(a.TrialityNonsplitCubicToralCharacterExpression, [
      G,
      theta,
      unknown,
    ]);
    return result;
  }).toThrow(/class|stratum/);
});
