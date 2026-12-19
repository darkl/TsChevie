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
  cubicToralUnipotent,
  cubicToralInvolution,
  cubicToralSplitA2,
  cubicToralCubicA1,
  cubicToralNonsplitA1,
  cubicToralRegularPowers,
} from './fixtures/TrialityCubicToralOracle.ts';

const G = a.rootdatum('3D4');
const N = a.q.pow(3).sub(1).mul(a.q.add(1));
const theta = { name: 'theta' };

function negative(input: a.RootDatumCoset) {
  const W = new a.Coxeter(input.W.cartan);
  return a.subspets(input, [], W.permtoword(a.longestperm(W)));
}

function primaryClass(family: 4 | 5 | 7 | 9, label: string, characteristic: number = 0) {
  const minus = family === 7 || family === 9;
  const z = a.symbolicElement('z', { fieldDegree: minus ? 6 : 3 });
  let coordinates: readonly a.SymbolicElement[] = [
    z,
    a.symbolicFrobenius(z, 2),
    a.symbolicConstant(1),
    elementPower(a.symbolicFrobenius(z), minus ? -1 : 1),
  ];
  let roots = [2];
  if (family === 4 || family === 9) roots = [2, 10];
  if (family === 7) {
    roots = [0, 1, 3];
    coordinates = [a.symbolicConstant(1), a.symbolicConstant(1), z, a.symbolicConstant(1)];
  }
  return a.trialityJordanClass(G, {
    torus: minus ? negative(G) : a.subspets(G, []),
    coordinates,
    centralizerRoots: roots,
    characteristic,
    label,
  });
}

// Independent root-frame chart: z^(q(q+1)), z^(q+1), z^(-Phi3), z^(q^2(q+1)).
function regularClass() {
  const z = a.symbolicElement('z', { fieldDegree: 6 });
  const f1 = a.symbolicFrobenius(z),
    f2 = a.symbolicFrobenius(z, 2),
    f3 = a.symbolicFrobenius(z, 3);
  return {
    kind: 'regular-semisimple' as const,
    torus: a.subspets(G, [], reflectionWord(G.W, 11)),
    coordinates: [
      elementProduct([f1, f2]),
      elementProduct([z, f1]),
      elementPower(elementProduct([z, f1, f2]), -1),
      elementProduct([f2, f3]),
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
  for (const exponents of expected) {
    const p = new a.LaurentPolynomial(exponents);
    const index = available.findIndex(
      (term) => residue(power(term.theta.argument[0]).sub(p), modulus).isZero,
    );
    expect(index).toBeGreaterThanOrEqual(0);
    const [term] = available.splice(index, 1);
    expect(term.coefficient).toEqual(new a.LaurentPolynomial(coefficient));
    expect(term.theta.argument).toHaveLength(1);
  }
}

it('pins [8,0], its original-X pairing, negative DL sign, normalizer and separate character domain', () => {
  const f = a.trialityCubicToralCharacterExpression(G, theta, regularClass());
  expect(f.publishedCharacter).toEqual([8, 0]);
  expect(f.characterWeight).toEqual([-1, 0, -1, 0]);
  expect(f.characterCoordinates).toEqual([{ name: 'theta', coordinate: 0, degree: 6, modulus: N }]);
  expect(f.characterConditions).toEqual([
    { kind: 'not-divisible', coordinate: 0, divisor: a.q.add(1) },
    { kind: 'not-divisible', coordinate: 0, divisor: a.q.pow(3).sub(1) },
    { kind: 'not-self-inverse', coordinate: 0, modulus: N },
  ]);
  expect(f.normalizerActions).toHaveLength(4);
  expect(f.normalizerPowers).toHaveLength(4);
  for (const p of cubicToralRegularPowers)
    expect(f.normalizerPowers).toContainEqual(new a.LaurentPolynomial(p));
  expect(characteristicPolynomial(f.torus.F)).toEqual(N);
  expect(f.torus.parent).toBe(G);
  expect(f.sign).toBe(-1);
  expect(f.degree).toEqual(new a.LaurentPolynomial(cubicToralUnipotent[0]));
  expect(f.conditions.length).toBeGreaterThan(4);
  expect(f.ambientCharacter(3)).toEqual([-3n, 0n, -3n, 0n]);
  assertPhases(f.terms, N, cubicToralRegularPowers, [-1n]);
});

it('reuses the general toral engine for native ambient unipotents and owned regular classes', () => {
  const torus = regularClass().torus;
  for (const parameter of [
    { kind: 'unipotent' as const, characteristic: 0, label: '3311(11)' },
    regularClass(),
  ]) {
    const f = a.trialityRegularTorusCharacterExpression(G, { torus, name: 'theta' }, parameter);
    expect(f.sign).toBe(-1);
    expect(f.contributions.length).toBeGreaterThan(0);
    expect(f.terms.every((term) => term.theta.argument.length === 4)).toBe(true);
  }
});

it('matches every native unipotent coefficient in the three references, both lattices and triality orientations', () => {
  for (const name of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(name);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const input = new a.RootDatumCoset(base.W, F);
      for (const characteristic of [0, 2, 3]) {
        const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
        for (const [j, label] of labels.entries()) {
          const f = a.trialityCubicToralCharacterExpression(input, theta, {
            kind: 'unipotent',
            characteristic,
            label,
          });
          expect(f.terms).toEqual([
            {
              coefficient: new a.LaurentPolynomial(cubicToralUnipotent[Math.min(j, 6)]),
              theta: { kind: 'theta', argument: [a.symbolicConstant(1).expression] },
            },
          ]);
        }
      }
    }
  }
});

it('retains every ordered involution column and its theta(-1) phase', () => {
  for (const [j, cl] of a.trialityInvolutionClasses(G).entries()) {
    const f = a.trialityCubicToralCharacterExpression(G, theta, cl);
    const total = f.terms.reduce(
      (sum, term) => sum.add(term.coefficient),
      a.LaurentPolynomial.of(0),
    );
    expect(total).toEqual(new a.LaurentPolynomial(cubicToralInvolution[j]));
    expect(
      f.terms.every(
        (term) => term.theta.argument[0].kind === 'constant' && term.theta.argument[0].value === -1,
      ),
    ).toBe(true);
  }
});

it('matches exact split-A2 and cubic-center A1 semisimple and mixed coefficients with the published generator', () => {
  for (const characteristic of [0, 2, 3]) {
    for (const family of [4, 5, 7] as const) {
      const labels =
        family === 4 ? ['111', '21', '3'] : family === 5 ? ['11', '2'] : ['11,11,11', '2,2,2'];
      const coefficients =
        family === 4 ? cubicToralSplitA2 : family === 5 ? cubicToralCubicA1 : cubicToralNonsplitA1;
      const modulus =
        family === 4 ? a.q.pow(2).add(a.q).add(1) : family === 5 ? a.q.pow(3).sub(1) : a.q.add(1);
      for (const [j, label] of labels.entries()) {
        const cl = primaryClass(family, label, characteristic);
        const f = a.trialityCubicToralCharacterExpression(G, theta, cl);
        expect(f.conditions).toBe(cl.conditions);
        assertPhases(f.terms, modulus, [[1n], [-1n]], coefficients[j]);
      }
    }
  }
});

it('keeps a certified torus miss distinct from invalid classes and invalid character residues', () => {
  const cl = primaryClass(9, '21');
  const f = a.trialityCubicToralCharacterExpression(G, theta, cl);
  expect(f.terms).toEqual([]);
  expect(f.contributions).toEqual([]);
  const options = { fieldSize: 3, character: [1], eigenvalues: { z: new a.Rational(1, 7) } };
  expect(f.specialize(options).value.equals(0)).toBe(true);
  expect(() => f.specialize({ ...options, eigenvalues: { z: 0 } })).toThrow(/class|regularity/);
  for (const k of [0, 4, 26, 52, 104])
    expect(() => f.specialize({ ...options, character: [k] })).toThrow(/regular/);
  expect(() => f.specialize({ ...options, character: [] })).toThrow(/exponent/);
  const z = a.symbolicElement('z', { fieldDegree: 12 });
  const phi12 = a.trialityToralCharacterExpression(
    G,
    { family: 'phi12', name: 'theta' },
    { kind: 'phi12', element: z },
  );
  const regularMiss = a.trialityCubicToralCharacterExpression(G, theta, {
    kind: 'regular-semisimple',
    torus: phi12.torus,
    coordinates: phi12.torusPoint(z),
  });
  expect(regularMiss.terms).toEqual([]);
  expect(
    regularMiss
      .specialize({ fieldSize: 2, character: [1], eigenvalues: { z: new a.Rational(1, 13) } })
      .value.equals(0),
  ).toBe(true);
});

it('preserves the native simply connected A1-cubed mixed labels through the certified Green isogeny', () => {
  const base = a.rootdatum('3D4sc');
  for (const F of [base.F, matrixPower(base.F, 2)]) {
    const input = new a.RootDatumCoset(base.W, F);
    for (const nonsplit of [false, true]) {
      for (const characteristic of [0, 2]) {
        const z = a.symbolicElement(
          'z',
          nonsplit ? { fieldDegree: 2, norm: a.symbolicConstant(1) } : { fieldDegree: 1 },
        );
        for (const [column, label] of ['11,11,11', '2,2,2'].entries()) {
          const cl = a.trialityJordanClass(input, {
            torus: nonsplit ? negative(input) : a.subspets(input, []),
            coordinates: [z, z, elementPower(z, 2), z],
            centralizerRoots: [0, 1, 3],
            characteristic,
            label,
          });
          expect(cl.greenTransport?.source).toBe(cl.centralizer);
          const f = a.trialityCubicToralCharacterExpression(input, theta, cl);
          expect(f.parameter).toBe(cl);
          expect(f.coset).toBe(input);
          if (nonsplit) {
            assertPhases(f.terms, a.q.add(1), [[1n], [-1n]], cubicToralNonsplitA1[column]);
          } else {
            expect(f.contributions).toEqual([]);
            expect(f.terms).toEqual([]);
          }
        }
      }
    }
  }
});

it('specializes the formal period exactly, including nonprimitive regular characters and rational conjugacy', () => {
  const f = a.trialityCubicToralCharacterExpression(G, theta, regularClass());
  for (const q of [2, 3]) {
    const n = (q ** 3 - 1) * (q + 1),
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
  const options = { fieldSize: 3, character: [13], eigenvalues: { z: new a.Rational(1, 104) } };
  const value = f.specialize(options).value;
  for (const k of [13, -13, 13 * 27, -13 * 27, 13 + 104])
    expect(f.specialize({ ...options, character: [k] }).value.equals(value)).toBe(true);
  expect(() => f.specialize({ ...options, eigenvalues: { z: 0 } })).toThrow(/regularity/);
});

it('checks every cyclic label against the independent exclusions in small even and odd fields', () => {
  for (const [q, count] of [
    [2, 3],
    [3, 19],
  ] as const) {
    const f = a.trialityCubicToralCharacterExpression(G, theta, {
      kind: 'unipotent',
      characteristic: q === 2 ? 2 : 0,
      label: q === 2 ? '62(11)' : '71',
    });
    const n = (q ** 3 - 1) * (q + 1);
    let regular = 0;
    for (let k = 0; k < n; k++) {
      const options = { fieldSize: q, character: [k], eigenvalues: {} };
      if (k % (q + 1) === 0 || k % (q ** 3 - 1) === 0 || (2 * k) % n === 0) {
        expect(() => f.specialize(options)).toThrow(/regular/);
      } else {
        expect(f.specialize(options).value.equals(-1)).toBe(true);
        regular++;
      }
    }
    expect(regular).toBe(4 * count);
  }
});

it('transports the marked period between conjugate torus frames without changing the generator pairing', () => {
  const parameter = regularClass();
  const reflection = G.W.reflectionMatrices[0];
  const conjugate = a.subspets(G, [], [0, ...parameter.torus.twistWord, G.frobeniusRoot(0)]);
  expect(conjugate.F).toEqual(multiply(multiply(reflection, parameter.torus.F), reflection));
  const point = parameter.coordinates;
  const coordinates = reflection.map((row) =>
    elementProduct(point.map((value, i) => elementPower(value, row[i]))),
  );
  const f = a.trialityCubicToralCharacterExpression(G, theta, {
    kind: 'regular-semisimple',
    torus: conjugate,
    coordinates,
  });
  assertPhases(f.terms, N, cubicToralRegularPowers, [-1n]);
});

it('certifies the primitive cyclic character after paired lattice shear, with no quotient of the supplied lattice', () => {
  const base = a.rootdatum('3D4sc');
  const W = new a.RootDatum(
    base.W.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
    base.W.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
  );
  const changed = a.spets(W, [1, 3, 2, 0]);
  for (const input of [G, base, changed]) {
    const f = a.trialityCubicToralCharacterExpression(input, theta, {
      kind: 'unipotent',
      characteristic: 0,
      label: '71',
    });
    expect(f.coset).toBe(input);
    expect(f.torus.W.simpleroots).toEqual([]);
    for (const q of [2, 3, 4, 5]) {
      const smith = smithNormalForm(
        f.torus.F.map((row, i) => row.map((x, j) => BigInt(q * x - (i === j ? 1 : 0)))),
      );
      const image = bigMultiply([f.ambientCharacter(1)], smith.right)[0];
      const order = image.reduce(
        (period, x, i) => lcm(period, new a.Rational(x, smith.diagonal[i][i]).denominator),
        1n,
      );
      expect(order).toBe(BigInt((q ** 3 - 1) * (q + 1)));
    }
  }
});

it('rejects unsupported native labels, foreign owners and unsupported root data before returning a zero', () => {
  expect(() =>
    a.trialityCubicToralCharacterExpression(G, theta, {
      kind: 'unipotent',
      characteristic: 2,
      label: '71',
    }),
  ).toThrow(/label/);
  const foreign = a.rootdatum('3D4');
  expect(() =>
    a.trialityCubicToralCharacterExpression(foreign, theta, primaryClass(4, '21')),
  ).toThrow(/owner/);
  expect(() =>
    a.trialityCubicToralCharacterExpression(a.spets(G.W), theta, regularClass()),
  ).toThrow(/triality/);
  expect(() =>
    a.trialityCubicToralCharacterExpression(G, { name: 'bad name' }, regularClass()),
  ).toThrow(/identifier/);
  const unknown: unknown = { kind: 'unknown' };
  expect(() => {
    const result: unknown = Reflect.construct(a.TrialityCubicToralCharacterExpression, [
      G,
      theta,
      unknown,
    ]);
    return result;
  }).toThrow(/class|stratum/);
});
