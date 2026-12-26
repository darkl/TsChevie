import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { sl3FourProjector } from './fixtures/finite-field/Sl3FourProjector.ts';
import { primitiveField } from './fixtures/finite-field/FiniteField.ts';

const primitive = { fieldSize: 3, character: [2], eigenvalues: { x: new a.Rational(1, 8) } };
const z = a.CyclotomicNumber.rootOfUnity(3);

function row(
  n: number,
  parts: readonly number[],
  classParts: readonly number[],
  labelPower: number = 0,
) {
  const G = a.rootdatum('sl', n);
  const x = a.symbolicElement('x', { fieldDegree: 2 });
  const parameter = a.determinantOneJordanClass(
    G,
    {
      kind: 'special-linear',
      primary: [
        { degree: n / 2, partition: classParts, element: n === 2 ? a.symbolicConstant(1) : x },
      ],
    },
    labelPower,
  );
  return a.specialLinearCharacterExpression(
    G,
    {
      factors: [{ degree: 2, partition: parts, character: 'theta' }],
      descent: 'psl',
    },
    parameter,
  );
}

it('evaluates the ordered SL2(3) pair through the public entry point', () => {
  const G = a.rootdatum('sl', 2);
  for (const labelPower of [0, 1])
    for (const index of [0, 1]) {
      const parameter = a.determinantOneJordanClass(
        G,
        {
          kind: 'special-linear',
          primary: [{ degree: 1, partition: [2], element: a.symbolicConstant(1) }],
        },
        labelPower,
      );
      const base = a.specialLinearCharacterExpression(
        G,
        {
          factors: [{ degree: 2, partition: [1], character: 'theta' }],
          descent: 'psl',
        },
        parameter,
      );
      const f = base.orderedConstituent({
        order: 2,
        index,
        determinantPermutation: [1, 0],
        originPower: 0,
      });
      expect(f.degree.evaluate(3).equals(1)).toBe(true);
      expect(f.whittakerIntervals).toEqual([2]);
      expect(f.terms[0].coefficient.equals(new a.RationalLaurentPolynomial(-1, 2))).toBe(true);
      expect(f.components[1].gauss).toEqual({ kind: 'gauss-product', order: 2, power: 1 });
      const options = { fieldSize: 3, character: [2], eigenvalues: {} };
      const value = f.specialize(options);
      const polynomial = f.polynomialValue(options);
      expect(polynomial.coefficient(0).equals(new a.Rational(-1, 2))).toBe(true);
      const sign = (-1) ** (index + labelPower);
      expect(
        polynomial.coefficient(0.5).equals(a.CyclotomicNumber.rootOfUnity(4).mul(sign).div(2)),
      ).toBe(true);
      expect(value.value.equals(z.pow(index === labelPower ? 1 : 2))).toBe(true);
      expect(value.label.power).toBe(labelPower);
      expect(value.projectiveLabel).toEqual(value.label);
    }
});

it('orders both GL4 repeated-quadratic rows and accounts for the companion origin reversal', () => {
  for (const [partition, sign] of [
    [[2], 1],
    [[1, 1], -1],
  ] as const) {
    for (const [phase, originPower, expected] of [
      [new a.Rational(1, 8), 0, [sign, -2 * sign]],
      [new a.Rational(1, 4), 1, sign === 1 ? [0, 3] : [2, -1]],
    ] as const) {
      for (const labelPower of [0, 1])
        for (const index of [0, 1]) {
          const f = row(4, partition, [2], labelPower).orderedConstituent({
            order: 2,
            index,
            determinantPermutation: [1, 0],
            originPower,
          });
          const trace = f.components[1];
          expect(trace.source.character.factors[0].degree).toBe(1);
          expect(trace.source.parameter[0].partition).toEqual([1]);
          expect(trace.coordinates[0]).toMatchObject({
            sourceCoordinate: 0,
            frobeniusPower: 0,
            power: 2,
          });
          const got = f.specialize({ ...primitive, eigenvalues: { x: phase } });
          expect(got.value.equals(expected[(index + labelPower) % 2])).toBe(true);
        }
    }
  }
});

it('retains symbolic unequal theta arguments and zero traces on uncompressed class parts', () => {
  const f = row(4, [2], [1, 1]).orderedConstituent({
    order: 2,
    index: 1,
    determinantPermutation: [1, 0],
    originPower: 0,
  });
  expect(f.components).toHaveLength(1);
  expect(f.terms.map((t) => t.theta.argument)).toEqual(
    f.source.lift.terms.map((t) => t.theta.argument),
  );
  expect(f.terms[1].coefficient.equals(new a.RationalLaurentPolynomial(a.q.pow(2).add(1), 2))).toBe(
    true,
  );
  expect(f.specialize(primitive).value.equals(4)).toBe(true);
});

it('constructs order-three formulas before choosing q, and evaluates the SL3(4) regular classes', () => {
  const G = a.rootdatum('sl', 3);
  const baseRow = {
    factors: ['eta', 'xi', 'nu'].map((character) => ({ degree: 1, partition: [1], character })),
  };
  for (const labelPower of [0, 1, 2])
    for (const index of [0, 1, 2]) {
      const parameter = a.determinantOneJordanClass(
        G,
        {
          kind: 'special-linear',
          primary: [{ degree: 1, partition: [3], element: a.symbolicConstant(1) }],
        },
        labelPower,
      );
      const f = a.specialLinearCharacterExpression(G, baseRow, parameter).orderedConstituent({
        order: 3,
        index,
        determinantPermutation: [1, 2, 0],
        originPower: 0,
      });
      expect(f.whittakerIntervals).toEqual([3]);
      expect(f.degree.evaluate(4).equals(35)).toBe(true);
      expect(f.components[1].source.parameter[0].partition).toEqual([1]);
      expect(f.components[1].source.character.factors).toHaveLength(1);
      const value = f.specialize({ fieldSize: 4, character: [0, 1, 2], eigenvalues: {} });
      // Independently checked by principal-series stable flags and the Schur projector.
      expect(value.value.equals(index === labelPower ? 3 : -1)).toBe(true);
    }
});

it('validates class and character domains even for zero trace coefficients', () => {
  const base = row(4, [2], [2]);
  expect(() =>
    base.orderedConstituent({ order: 2, index: 0, determinantPermutation: [0, 1], originPower: 0 }),
  ).toThrow(/permutation|cycle/);
  expect(() =>
    base.orderedConstituent({ order: 2, index: 2, determinantPermutation: [1, 0], originPower: 0 }),
  ).toThrow(/index/);
  const f = base.orderedConstituent({
    order: 2,
    index: 0,
    determinantPermutation: [1, 0],
    originPower: 0,
  });
  expect(() => f.specialize({ ...primitive, character: [1] })).toThrow(/stabilizer|self-twist/);
  expect(() => f.specialize({ ...primitive, eigenvalues: { x: 0 } })).toThrow(/orbit|regularity/);
  expect(() => f.specialize({ ...primitive, character: [0] })).toThrow(/Frobenius/);
  // The unselected API retains its guard until an ordered row and its domain are supplied.
  expect(() => base.specialize(primitive)).toThrow(/individual SL constituent/);
});

it('checks both order-three intertwiners independently by GL3(4) induced flags and the projector', () => {
  expect(sl3FourProjector().every((trace) => trace.equals(4))).toBe(true);
});

it('keeps the composite-order SL4(5) row even when only its quadratic trace survives', () => {
  const G = a.rootdatum('sl', 4);
  for (const labelPower of [0, 1])
    for (const index of [0, 1, 2, 3]) {
      const parameter = a.determinantOneJordanClass(
        G,
        {
          kind: 'special-linear',
          primary: [{ degree: 1, partition: [2, 2], element: a.symbolicConstant(1) }],
        },
        labelPower,
      );
      const character = {
        factors: ['a', 'b', 'c', 'd'].map((character) => ({
          degree: 1,
          partition: [1],
          character,
        })),
      };
      const base = a.specialLinearCharacterExpression(G, character, parameter);
      const selection = { order: 4, index, determinantPermutation: [1, 2, 3, 0], originPower: 0 };
      const f = base.orderedConstituent(selection);
      const options = { fieldSize: 5, character: [0, 1, 2, 3], eigenvalues: {} };
      expect(f.components.map((c) => c.order)).toEqual([1, 2]);
      expect(
        f.components[1].coefficient.equals(
          new a.RationalLaurentPolynomial(a.q.mul((-1) ** (index + labelPower)), 4),
        ),
      ).toBe(true);
      // Direct normalized quadratic traces on the 30 free stable planes
      // contribute 30*5=150. The ordinary flag count is 30+36=66.
      expect(base.lift.specialize(options).value.equals(66)).toBe(true);
      expect(f.specialize(options).value.equals((index + labelPower) % 2 === 0 ? 54 : -21)).toBe(
        true,
      );
      const projective = a.specialLinearCharacterExpression(
        G,
        { ...character, descent: 'psl' },
        parameter,
      );
      expect(() => projective.orderedConstituent(selection).specialize(options)).toThrow(/scalar/);
    }
});

it('uses the absolute-trace Gauss normalization over the square field F9', () => {
  const F = primitiveField(3, 2),
    squares = new Set(Array.from({ length: 8 }, (_, i) => F.mul(i + 1, i + 1)));
  let direct = a.CyclotomicNumber.of(0);
  for (let x = 1; x < 9; x++) {
    const trace = F.add(x, F.pow(x, 3));
    expect(trace < 3).toBe(true);
    direct = direct.add(z.pow(trace).mul(squares.has(x) ? 1 : -1));
  }
  expect(direct.equals(3)).toBe(true);
  const G = a.rootdatum('sl', 2),
    parameter = a.determinantOneJordanClass(G, {
      kind: 'special-linear',
      primary: [{ degree: 1, partition: [2], element: a.symbolicConstant(1) }],
    });
  const base = a.specialLinearCharacterExpression(
    G,
    {
      factors: [{ degree: 2, partition: [1], character: 'theta' }],
    },
    parameter,
  );
  for (const index of [0, 1])
    for (const additiveCharacterSquareClass of [1, -1] as const) {
      const f = base.orderedConstituent({
        order: 2,
        index,
        determinantPermutation: [1, 0],
        originPower: 0,
        additiveCharacterSquareClass,
      });
      const value = f.specialize({ fieldSize: 9, character: [5], eigenvalues: {} });
      const expected = direct
        .mul(additiveCharacterSquareClass * (-1) ** index)
        .sub(1)
        .div(2);
      expect(value.value.equals(expected)).toBe(true);
      expect(value.degree.equals(4)).toBe(true);
    }
});

it('keeps the quartic Gauss pairing sign and rejects a wrong self-twist generator', () => {
  const G = a.rootdatum('sl', 4);
  const parameter = a.determinantOneJordanClass(G, {
    kind: 'special-linear',
    primary: [{ degree: 1, partition: [4], element: a.symbolicConstant(1) }],
  });
  const f = a
    .specialLinearCharacterExpression(
      G,
      {
        factors: ['a', 'b', 'c', 'd'].map((character) => ({
          degree: 1,
          partition: [1],
          character,
        })),
      },
      parameter,
    )
    .orderedConstituent({
      order: 4,
      index: 0,
      determinantPermutation: [1, 2, 3, 0],
      originPower: 0,
    });
  const root = a.CyclotomicNumber.rootOfUnity(5),
    i = a.CyclotomicNumber.rootOfUnity(4);
  const generatorPowers = [1, 2, 4, 3];
  let product = a.CyclotomicNumber.of(1),
    quadratic = a.CyclotomicNumber.of(0);
  for (const exponent of [1, 2, 3]) {
    let sum = a.CyclotomicNumber.of(0);
    for (const [power, t] of generatorPowers.entries()) {
      sum = sum.add(i.pow(power * exponent).mul(root.pow(t)));
    }
    if (exponent === 2) quadratic = sum;
    product = product.mul(sum);
  }
  expect(product.equals(quadratic.mul(-5))).toBe(true);
  const value = f.specialize({ fieldSize: 5, character: [0, 1, 2, 3], eigenvalues: {} });
  expect(value.terms.find((t) => t.order === 4)?.gauss.equals(product)).toBe(true);
  const zero = f.source
    .orderedConstituent({ ...f.selection, index: 1 })
    .specialize({
      fieldSize: 5,
      character: [0, 1, 2, 3],
      eigenvalues: {},
    })
    .terms.find((t) => t.order === 4);
  expect(zero?.coefficient.equals(0)).toBe(true);
  expect(zero?.gauss.equals(product)).toBe(true);
  expect(zero?.contribution.equals(0)).toBe(true);
  const S = a.rootdatum('sl', 3);
  const bad = a
    .specialLinearCharacterExpression(
      S,
      {
        factors: ['x', 'y', 'z'].map((character) => ({ degree: 1, partition: [1], character })),
      },
      a.determinantOneJordanClass(S, {
        kind: 'special-linear',
        primary: [{ degree: 1, partition: [3], element: a.symbolicConstant(1) }],
      }),
    )
    .orderedConstituent({
      order: 3,
      index: 0,
      determinantPermutation: [2, 0, 1],
      originPower: 0,
    });
  expect(() => bad.specialize({ fieldSize: 4, character: [0, 1, 2], eigenvalues: {} })).toThrow(
    /translation/,
  );
});

it('enforces term budgets and rejects a nonexistent nonsquare additive scale in characteristic two', () => {
  const S = a.rootdatum('sl', 2);
  const base = a.specialLinearCharacterExpression(
    S,
    {
      factors: [{ degree: 2, partition: [1], character: 'eta' }],
    },
    a.determinantOneJordanClass(S, {
      kind: 'special-linear',
      primary: [{ degree: 1, partition: [2], element: a.symbolicConstant(1) }],
    }),
  );
  const selection = { order: 2, index: 0, determinantPermutation: [1, 0], originPower: 0 };
  expect(() => base.orderedConstituent(selection, 1)).toThrow(/maximumTerms/);
  const small = base.orderedConstituent(selection, 2);
  expect(() => small.specialize({ fieldSize: 3, character: [2], eigenvalues: {} })).toThrow(
    /maximumTerms/,
  );
  const even = base.orderedConstituent({
    order: 1,
    index: 0,
    determinantPermutation: [0, 1],
    originPower: 0,
    additiveCharacterSquareClass: -1,
  });
  expect(() => even.specialize({ fieldSize: 4, character: [1], eigenvalues: {} })).toThrow(
    /square/,
  );
});
