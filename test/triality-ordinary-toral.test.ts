import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { integerInverse, matrixPower, multiply } from '../src/algebra/Matrix.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { connectedOrderPolynomial } from '../src/rootdata/semisimple/rational/ReductiveOrder.js';
import { eigenvaluePhase } from '../src/unipotent/class-functions/symbolic/EigenvalueSpecialization.js';
import {
  trialityEvenToralColumn,
  trialityOddToralColumn,
  trialityToralDegree,
} from './fixtures/TrialityToralOracle.ts';

const input = a.rootdatum('3D4');
const z = a.symbolicElement('z', { fieldDegree: 12 });

function period() {
  return a.trialityToralCharacterExpression(
    input,
    { family: 'phi12', name: 'theta' },
    {
      kind: 'phi12',
      element: z,
    },
  );
}

it('constructs the actual toral family symbolically from its original rational torus lattice', () => {
  const f = period();
  expect(f.degree).toEqual(new a.LaurentPolynomial(trialityToralDegree));
  expect(f.characterCoordinates).toEqual([
    {
      name: 'theta',
      coordinate: 0,
      modulus: new a.LaurentPolynomial([1n, 0n, -1n, 0n, 1n]),
    },
  ]);
  expect(f.torus.parent).toBe(input);
  expect(f.normalizerActions).toHaveLength(4);
  expect(multiply(f.cyclicBasis, integerInverse(f.cyclicBasis))).toEqual([
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]);
  expect(f.terms).toHaveLength(4);
  expect(f.terms.every((t) => t.coefficient.equals(1))).toBe(true);
  const expected: readonly (readonly a.EigenvalueExpression[])[] = [
    [z.expression],
    [{ kind: 'power', value: z.expression, exponent: -1 }],
    [a.symbolicFrobenius(z, 3).expression],
    [{ kind: 'power', value: a.symbolicFrobenius(z, 3).expression, exponent: -1 }],
  ];
  for (const argument of expected) {
    expect(f.terms.map((term) => term.theta.argument)).toContainEqual(argument);
  }
  expect(f.conditions.some((condition) => condition.kind === 'not-equal')).toBe(true);
});

it('compares every unipotent coefficient to the three independent symbolic generic references', () => {
  for (const [characteristic, columns] of [
    [0, trialityOddToralColumn],
    [2, trialityEvenToralColumn],
    [3, trialityOddToralColumn],
  ] as const) {
    for (const column of columns) {
      const f = a.trialityToralCharacterExpression(
        input,
        { family: 'phi12', name: 'theta' },
        {
          kind: 'unipotent',
          characteristic,
          label: column.native,
        },
      );
      expect(f.terms).toEqual([
        {
          coefficient: new a.LaurentPolynomial(column.coefficients),
          theta: { kind: 'theta', argument: [a.symbolicConstant(1).expression] },
        },
      ]);
    }
  }
});

it('orders the rational 3311 pair by its independent centralizer polynomials', () => {
  for (const characteristic of [0, 2]) {
    const Q = a.greenTable(a.unipotentClasses(input, characteristic));
    const groupOrder = connectedOrderPolynomial(input);
    for (const [label, sign] of [
      ['3311(11)', 1],
      ['3311(2)', -1],
    ] as const) {
      const index = Q.columnNames.indexOf(label);
      expect(index).toBeGreaterThanOrEqual(0);
      const cardinality = Q.cardClass[index];
      const centralizer = a.q
        .pow(8)
        .mul(a.q.pow(2).add(a.q.mul(sign)).add(1))
        .mul(2);
      let product: a.LaurentPolynomial;
      if (cardinality instanceof a.RationalLaurentPolynomial) {
        product = cardinality.numerator.mul(centralizer);
        expect(product.equals(groupOrder.mul(cardinality.denominator))).toBe(true);
      } else {
        product = cardinality.mul(centralizer);
        expect(product.equals(groupOrder)).toBe(true);
      }
    }
  }
});

it('calibrates CTblLib rows 31,32,33 after marking t=ab in 13A and theta(t)=E(13)', () => {
  const f = period();
  const root = a.CyclotomicNumber.rootOfUnity(13);
  const P = (j: number) =>
    [1, 5, 8, 12].reduce((v, h) => v.add(root.pow(j * h)), a.CyclotomicNumber.of(0));
  // The explicit marking is part of this comparison; no canonical matrix-to-ATLAS map is assumed.
  const rows = [
    { atlas: 31, exponent: 1, periods: [1, 2, 4] },
    { atlas: 32, exponent: 4, periods: [4, 1, 2] },
    { atlas: 33, exponent: 2, periods: [2, 4, 1] },
  ];
  for (const row of rows) {
    for (const [i, power] of [1, 2, 4].entries()) {
      const value = f.specialize({
        fieldSize: 2,
        character: [row.exponent],
        eigenvalues: { z: new a.Rational(power, 13) },
      });
      expect(value.value.equals(P(row.periods[i]))).toBe(true);
    }
  }
  expect(f.degree.evaluate(2).toBigInt()).toBe(3969n);
  const point = f.torusPoint(z);
  const values = new Map([['z', new a.Rational(1, 13)]]);
  const coordinates = point.map((element) => eigenvaluePhase(element.expression, 2n, values));
  const t = a.ss(input.W, coordinates);
  expect(t.order).toBe(13n);
  expect(t.pullback(f.torus.F.map((row) => row.map((x) => 2 * x))).toJSON()).toEqual(t.toJSON());
  const weight = f.ambientCharacter(1);
  const pairing = coordinates.reduce(
    (sum, phase, i) => sum.add(phase.mul(weight[i])),
    new a.Rational(0),
  );
  expect(pairing.sub(new a.Rational(1, 13)).denominator).toBe(1n);
});

it('allows nonprimitive but regular parameters at a composite Phi12 modulus', () => {
  const f = period();
  const options = { fieldSize: 7, character: [13], eigenvalues: { z: new a.Rational(1, 13) } };
  expect(f.specialize(options).value.equals(4)).toBe(true);
  expect(f.specialize({ ...options, character: [13 + 2353] }).value.equals(4)).toBe(true);
  expect(() => f.specialize({ ...options, character: [2353] })).toThrow(/nontrivial|regular/);
  expect(() => f.specialize({ ...options, eigenvalues: { z: 0 } })).toThrow();
});

it('retains Frobenius and the lattice in both orientations and both native isogenies', () => {
  for (const family of ['3D4', '3D4sc'] as const) {
    const base = a.rootdatum(family);
    for (const F of [base.F, matrixPower(base.F, 2)]) {
      const twisted = new a.RootDatumCoset(base.W, F);
      const f = a.trialityToralCharacterExpression(
        twisted,
        { family: 'phi12', name: 'theta' },
        {
          kind: 'phi12',
          element: z,
        },
      );
      expect(f.group).toBe(base.W);
      expect(f.coset).toBe(twisted);
      expect(f.torus.parent).toBe(twisted);
      expect(f.degree).toEqual(new a.LaurentPolynomial(trialityToralDegree));
      expect(
        f.specialize({ fieldSize: 3, character: [1], eigenvalues: { z: new a.Rational(1, 73) } })
          .terms,
      ).toHaveLength(4);
    }
  }
});

it('validates an empty regular torus intersection before returning its zero value', () => {
  const T = a.twistings(input, [])[0];
  const coordinates = ['x1', 'x2', 'x3', 'x4'].map((name) =>
    a.symbolicElement(name, { fieldDegree: 3 }),
  );
  const f = a.trialityToralCharacterExpression(
    input,
    { family: 'phi12', name: 'theta' },
    {
      kind: 'regular-semisimple',
      torus: T,
      coordinates,
    },
  );
  expect(f.terms).toEqual([]);
  const eigenvalues = {
    x1: new a.Rational(25, 124),
    x2: new a.Rational(5, 124),
    x3: new a.Rational(1, 4),
    x4: new a.Rational(1, 124),
  };
  expect(f.specialize({ fieldSize: 5, character: [1], eigenvalues }).value.equals(0)).toBe(true);
  expect(() =>
    f.specialize({
      fieldSize: 5,
      character: [1],
      eigenvalues: { x1: 0, x2: 0, x3: 0, x4: 0 },
    }),
  ).toThrow();
  expect(() => f.specialize({ fieldSize: 5, character: [0], eigenvalues })).toThrow();
  // An existing nonregular order-seven point with split A2 centralizer.
  // It is outside this regular stratum; it must not be silently evaluated as a torus miss.
  expect(() =>
    f.specialize({
      fieldSize: 2,
      character: [1],
      eigenvalues: {
        x1: new a.Rational(1, 7),
        x2: new a.Rational(4, 7),
        x3: 0,
        x4: new a.Rational(2, 7),
      },
    }),
  ).toThrow(/regularity/);
});

it('transports all four points between Weyl-conjugate rational torus frames', () => {
  const f = period();
  const reflection = input.W.reflectionMatrices[0];
  const conjugate = a.subspets(input, [], [0, ...f.torus.twistWord, input.frobeniusRoot(0)]);
  expect(conjugate.F).toEqual(multiply(multiply(reflection, f.torus.F), reflection));
  const point = f.torusPoint(z);
  const coordinates = reflection.map((row) =>
    elementProduct(point.map((value, i) => elementPower(value, row[i]))),
  );
  const g = a.trialityToralCharacterExpression(
    input,
    { family: 'phi12', name: 'theta' },
    {
      kind: 'regular-semisimple',
      torus: conjugate,
      coordinates,
    },
  );
  expect(g.terms).toHaveLength(4);
  for (const term of f.terms) expect(g.terms).toContainEqual(term);
  const options = { fieldSize: 2, character: [1], eigenvalues: { z: new a.Rational(1, 13) } };
  expect(g.specialize(options).value.equals(f.specialize(options).value)).toBe(true);
});

it('certifies the same character module after a paired integral lattice shear', () => {
  const base = a.rootdatum('3D4sc');
  const W = new a.RootDatum(
    base.W.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
    base.W.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
  );
  const changed = a.spets(W, [1, 3, 2, 0]);
  const f = a.trialityToralCharacterExpression(
    changed,
    { family: 'phi12', name: 'theta' },
    {
      kind: 'phi12',
      element: z,
    },
  );
  expect(f.group).toBe(W);
  expect(f.coset).toBe(changed);
  expect(f.torus.parent).toBe(changed);
  expect(f.degree).toEqual(new a.LaurentPolynomial(trialityToralDegree));
  expect(f.terms).toEqual(period().terms);
});

it('keeps owner, characteristic and unsupported-series guards at the public boundary', () => {
  const f = a.trialityToralCharacterExpression(
    input,
    { family: 'phi12', name: 'theta' },
    {
      kind: 'unipotent',
      characteristic: 0,
      label: '3311(11)',
    },
  );
  expect(() => f.specialize({ fieldSize: 2, character: [1], eigenvalues: {} })).toThrow(
    /characteristic/,
  );
  expect(() =>
    a.trialityToralCharacterExpression(
      input,
      { family: 'phi12', name: 'theta' },
      {
        kind: 'unipotent',
        characteristic: 2,
        label: '71',
      },
    ),
  ).toThrow(/label/);
  const foreign = a.rootdatum('3D4');
  expect(() =>
    a.trialityToralCharacterExpression(
      input,
      {
        family: 'phi12',
        name: 'theta',
        torus: a.twistings(foreign, [])[3],
      },
      { kind: 'phi12', element: z },
    ),
  ).toThrow(/owner/);
  expect(() =>
    a.trialityToralCharacterExpression(
      input,
      {
        family: 'phi12',
        name: 'theta',
        torus: a.twistings(input, [])[0],
      },
      { kind: 'phi12', element: z },
    ),
  ).toThrow(/Phi12/);
  expect(() =>
    a.trialityToralCharacterExpression(
      a.spets(input.W),
      {
        family: 'phi12',
        name: 'theta',
      },
      { kind: 'phi12', element: z },
    ),
  ).toThrow(/triality/);
});

it('transports the cyclic class and character marks through the actual central isogeny', () => {
  const adjoint = period();
  const simplyConnected = a.trialityToralCharacterExpression(
    a.rootdatum('3D4sc'),
    {
      family: 'phi12',
      name: 'theta',
    },
    { kind: 'phi12', element: z },
  );
  const inclusion = simplyConnected.group.simpleroots;
  expect(multiply(inclusion, simplyConnected.torus.F)).toEqual(
    multiply(adjoint.torus.F, inclusion),
  );
  const transported = multiply(
    multiply([adjoint.cyclicWeight], inclusion),
    integerInverse(simplyConnected.cyclicBasis),
  )[0];
  // lambda_ad = (1-q^3)*lambda_sc in X(T)/(qF-I)X(T).
  expect(transported).toEqual([1, 0, 0, -1]);
  for (const q of [2, 3, 4, 5]) {
    const modulus = q ** 4 - q ** 2 + 1;
    const u = 1 - q ** 3;
    const inverseTwo = (modulus + 1) / 2;
    const inverse = ((1 + q ** 3) * inverseTwo) % modulus;
    const source = adjoint.specialize({
      fieldSize: q,
      character: [1],
      eigenvalues: { z: new a.Rational(1, modulus) },
    });
    const target = simplyConnected.specialize({
      fieldSize: q,
      character: [u],
      eigenvalues: { z: new a.Rational(inverse, modulus) },
    });
    expect(target.value.equals(source.value)).toBe(true);
    const coordinates = simplyConnected
      .torusPoint(z)
      .map((element) =>
        eigenvaluePhase(
          element.expression,
          BigInt(q),
          new Map([['z', new a.Rational(inverse, modulus)]]),
        ),
      );
    const adjointPhases = inclusion.map((row) =>
      coordinates.reduce((sum, value, i) => sum.add(value.mul(row[i])), new a.Rational(0)),
    );
    const pairing = adjointPhases.reduce(
      (sum, value, i) => sum.add(value.mul(adjoint.cyclicWeight[i])),
      new a.Rational(0),
    );
    expect(pairing.sub(new a.Rational(1, modulus)).denominator).toBe(1n);
  }
});
