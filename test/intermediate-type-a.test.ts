import { expect, it } from 'vitest';
import { unitaryPlaneTraces } from './fixtures/finite-field/UnitaryPlaneTraces.ts';
import * as api from '../src/index.js';

const { Rational, CyclotomicHalfPolynomial, intermediateTypeACharacter } = api;
const zero = new Rational(0);
const one = new CyclotomicHalfPolynomial([1]);
const q = new CyclotomicHalfPolynomial([1], 1);
type Step = 1 | -1;
type Source = api.GeneralLinearCharacterExpression | api.UnitaryCharacterExpression;

function principal(step: Step, partitions: readonly (readonly number[])[]): Source {
  const n = partitions.flat().reduce((a, b) => a + b, 0);
  const character = {
    factors: Array.from({ length: n }, (_, i) => ({
      degree: 1,
      partition: [1],
      character: 'a' + i,
    })),
  };
  const primary = partitions.map((partition, i) => {
    let element = api.symbolicElement('b' + i, { fieldDegree: 1 });
    if (step === -1) {
      element = api.symbolicElement('b' + i, { fieldDegree: 2, norm: api.symbolicConstant(1) });
    }
    return { degree: 1, partition, element };
  });
  if (step === 1) {
    return api.generalLinearCharacterExpression(api.rootdatum('gl', n), character, primary);
  }
  return api.unitaryCharacterExpression(api.rootdatum('u', n), character, primary);
}

// §35. A pair of 3-chains with scalar discrepancy −1. The degree-three
// coefficient of (1+X³)(1+ζ₃X³) cancels θ. For GU the ordinary and
// compressed split-spectrum rows each have Lusztig–Srinivasan sign −1.
it('uses full determinant traces on both nonlifting classes of the linear and unitary six-space', () => {
  for (const [step, fieldSize] of [
    [1, 19],
    [-1, 17],
  ] as const) {
    const row = intermediateTypeACharacter(principal(step, [[3], [3]]), { kernelOrder: 2 });
    const point = {
      fieldSize,
      character: [0, 6, 12, 2, 8, 14],
      scalarWeight: -6,
      scalar: new Rational(1, 36),
      eigenvalues: { b0: zero, b1: new Rational(1, 18) },
      originPower: 0,
    };
    expect(row.determinantIndex.evaluate(fieldSize).toBigInt()).toBe(3n);
    expect(row.restriction(point)).toMatchObject({ order: 3, fullOrder: 3, kernelOrder: 2 });
    const a = one.add(q.mul(q).scale(2)).scale(new Rational(step, 3));
    const b = one.add(q.mul(q).scale(-1)).scale(new Rational(step, 3));
    const formula = row.orderedConstituent({
      order: 3,
      determinantPermutation: [1, 2, 0, 4, 5, 3],
      originPower: 0,
      index: 0,
    });
    expect(formula.centralFactor.scalarDiscrepancy.equals(api.q.mul(-step).add(1))).toBe(true);
    expect(formula.polynomialValue(point)).toEqual(a);
    expect(() => formula.polynomialValue({ ...point, scalar: zero })).toThrow(/determinant/);
    const values = row.values(point);
    expect(values).toEqual([a, b, b]);
    expect(row.values({ ...point, labelPower: 1 })).toEqual([b, a, b]);
    expect(row.values({ ...point, originPower: -1 })).toEqual([b, b, a]);
    if (step === 1) {
      expect(values.map((x) => x.evaluate(19).toBigInt())).toEqual([241n, -120n, -120n]);
    }
    expect(() => row.values({ ...point, scalar: zero })).toThrow(/determinant/);
    expect(() => row.values({ ...point, scalarWeight: -5 })).toThrow(/scalar/);
    expect(() => row.values({ ...point, labelPower: 3 })).toThrow(/label/);
  }
});

// The direct F9 Gauss sums in ordered-sl-values and ordered-su-values give
// (−1 + s√q)/2 and (1 − s√q)/2 with the native linear and Hermitian origins.
// A fixed row carries its additive scale even when the point omits it.
it('uses the same additive scale in a fixed quotient row and its determinant packet', () => {
  const row = { factors: [{ degree: 2, partition: [1], character: 'r' }] };
  const linear = api.generalLinearCharacterExpression(api.rootdatum('gl', 2), row, [
    { degree: 1, partition: [2], element: api.symbolicElement('x', { fieldDegree: 1 }) },
  ]);
  const normOne = api.symbolicElement('x', { fieldDegree: 2, norm: api.symbolicConstant(1) });
  const unitary = api.unitaryCharacterExpression(api.rootdatum('u', 2), row, [
    { degree: 1, partition: [2], element: normOne },
  ]);
  for (const [source, residue, step] of [
    [linear, 5, 1],
    [unitary, 4, -1],
  ] as const) {
    const packet = intermediateTypeACharacter(source, { kernelOrder: 1 });
    const point = {
      fieldSize: 9,
      character: [residue],
      eigenvalues: { x: zero },
      scalar: zero,
      originPower: 0,
    };
    for (const [scale, opposite] of [
      [1, -1],
      [-1, 1],
    ] as const) {
      const fixed = packet.orderedConstituent({
        order: 2,
        index: 0,
        determinantPermutation: [1, 0],
        originPower: 0,
        additiveCharacterSquareClass: scale,
      });
      const gauss = new CyclotomicHalfPolynomial([step * scale], 0.5);
      const expected = one.scale(-step).add(gauss).scale(new Rational(1, 2));
      expect(fixed.polynomialValue(point).toCanonical(4)).toEqual(expected.toCanonical(4));
      expect(
        packet.values({ ...point, additiveCharacterSquareClass: scale })[0].toCanonical(4),
      ).toEqual(expected.toCanonical(4));
      expect(() =>
        fixed.polynomialValue({ ...point, additiveCharacterSquareClass: opposite }),
      ).toThrow(/marks/);
    }
  }
});

it('uses the square of the order-four intertwiner when just two powers descend', () => {
  for (const [step, fieldSize] of [
    [1, 5],
    [-1, 3],
  ] as const) {
    const row = intermediateTypeACharacter(principal(step, [[4]]), { kernelOrder: 2 });
    const point = {
      fieldSize,
      character: [0, 1, 2, 3],
      scalarWeight: -6,
      scalar: zero,
      eigenvalues: { b0: zero },
      originPower: 0,
    };
    expect(row.restriction(point)).toMatchObject({ fullOrder: 4, order: 2 });
    const pair = row.values(point);
    expect(pair[0].add(pair[1])).toEqual(one);
    // The compressed GU₂ row has degree-one factors on the anisotropic torus.
    // Its regular unipotent value is −1, whereas the GL₂ value is +1.
    expect(pair[0].add(pair[1].scale(-1))).toEqual(q.scale(step));
    expect(row.values({ ...point, labelPower: 1 })).toEqual([...pair].reverse());
    expect(row.values({ ...point, scalar: new Rational(1, 2) })).toEqual(pair);
  }
});

it('tests the two independent central relations and the actual torus cocycle before any vanishing', () => {
  const lift = principal(1, [[1], [1]]);
  const point = {
    fieldSize: 3,
    character: [0, 1],
    scalarWeight: -1,
    scalar: new Rational(1, 4),
    eigenvalues: { b0: zero, b1: new Rational(1, 2) },
    originPower: 0,
  };
  const quotient = intermediateTypeACharacter(lift, { kernelOrder: 2 });
  expect(() => quotient.restriction(point)).toThrow(/kernel/);
  const extension = intermediateTypeACharacter(lift, {
    kernelOrder: 2,
    kernelCoordinates: [-1],
    frobenius: [[1]],
  });
  const x = { ...point, torus: [new Rational(1, 4)], torusWeight: [1] };
  const formula = extension.orderedConstituent({
    order: 2,
    determinantPermutation: [1, 0],
    originPower: 0,
    index: 0,
  });
  expect(formula.order).toBe(1);
  expect(formula.centralFactor.frobenius).toEqual([[1]]);
  expect(formula.centralFactor.kernelCoordinates).toEqual([-1n]);
  expect(formula.polynomialValue(x)).toEqual(extension.values(x)[0]);
  expect(() => formula.polynomialValue({ ...x, torus: [zero] })).toThrow(/Frobenius/);
  expect(() => formula.polynomialValue({ ...x, torusWeight: [0] })).toThrow(/kernel/);
  expect(extension.restriction(x).order).toBe(1);
  const nonzero = {
    ...x,
    fieldSize: 5,
    scalar: new Rational(1, 8),
    torus: [new Rational(1, 8)],
    eigenvalues: { b0: zero, b1: new Rational(1, 4) },
  };
  const i = api.CyclotomicNumber.rootOfUnity(4);
  const expected = one.scale(i.add(1));
  const regular = extension.orderedConstituent({
    order: 1,
    determinantPermutation: [0, 1],
    originPower: 0,
    index: 0,
  });
  expect(regular.polynomialValue(nonzero)).toEqual(expected);
  expect(regular.polynomialValue({ ...nonzero, torus: [new Rational(3, 8)] })).toEqual(
    expected.scale(i),
  );
  expect(() => formula.polynomialValue(nonzero)).toThrow(/full rational stabilizer/);
  expect(extension.values(nonzero)).toEqual([expected]);
  expect(extension.values({ ...nonzero, torus: [new Rational(3, 8)] })).toEqual([
    expected.scale(i),
  ]);
  expect(
    extension.values({ ...nonzero, torus: [new Rational(5, 8)], scalar: new Rational(5, 8) }),
  ).toEqual([expected]);
  expect(() => extension.values({ ...x, torus: [zero] })).toThrow(/Frobenius/);
  expect(() => extension.values({ ...x, torusWeight: [0] })).toThrow(/kernel/);
  expect(() => extension.values({ ...x, scalarWeight: 0 })).toThrow(/scalar/);
});

it('retains nontrivial Frobenius on the central torus and ignores infinitesimal kernel factors', () => {
  const lift = principal(-1, [[3]]);
  const row = intermediateTypeACharacter(lift, {
    kernelOrder: 3,
    kernelCoordinates: [1, -1],
    frobenius: [
      [0, 1],
      [1, 0],
    ],
  });
  const point = {
    fieldSize: 3,
    character: [0, 1, 2],
    scalarWeight: -3,
    scalar: zero,
    eigenvalues: { b0: zero },
    torus: [new Rational(1, 8), new Rational(3, 8)],
    torusWeight: [1, 0],
    originPower: 0,
  };
  const formula = row.orderedConstituent({
    order: 1,
    determinantPermutation: [0, 1, 2],
    index: 0,
    originPower: 0,
  });
  expect(formula.centralFactor.frobenius).toEqual([
    [0, 1],
    [1, 0],
  ]);
  expect(formula.polynomialValue(point)).toEqual(
    one.scale(api.CyclotomicNumber.rootOfUnity(8).neg()),
  );
  expect(row.restriction(point)).toMatchObject({ order: 1, kernelOrder: 1 });
  expect(row.values(point)).toEqual([one.scale(api.CyclotomicNumber.rootOfUnity(8).neg())]);
});

it('descends the three independently counted GU4 plane traces, including a mixed argument', () => {
  const expected = unitaryPlaneTraces();
  const element = api.symbolicElement('x', { fieldDegree: 2, norm: api.symbolicConstant(1) });
  const other = api.symbolicElement('y', { fieldDegree: 2, norm: api.symbolicConstant(1) });
  const row = { factors: [{ degree: 2, partition: [2], character: 'r' }] };
  for (const [i, primary] of [
    [{ degree: 1, partition: [4], element }],
    [{ degree: 1, partition: [2, 2], element }],
    [
      { degree: 1, partition: [2], element },
      { degree: 1, partition: [2], element: other },
    ],
  ].entries()) {
    const lift = api.unitaryCharacterExpression(api.rootdatum('u', 4), row, primary);
    const packet = intermediateTypeACharacter(lift, { kernelOrder: 2 });
    const data = {
      fieldSize: 3,
      character: [1],
      eigenvalues: { x: zero, y: new Rational(1, 2) },
      scalar: zero,
      originPower: 0,
    };
    const formula = packet.orderedConstituent({
      order: 2,
      index: 0,
      determinantPermutation: [1, 0],
      originPower: 0,
    });
    const [a, b] = packet.values(data);
    expect(formula.polynomialValue(data)).toEqual(a);
    const difference = a.add(b.scale(-1));
    let power = 1;
    if (i === 1) {
      power = 2;
    }
    expect(difference).toEqual(new CyclotomicHalfPolynomial([-1], power));
    expect(difference.evaluate(3).toBigInt()).toBe(BigInt(expected[i]));
    expect(packet.values({ ...data, labelPower: 1 })).toEqual([b, a]);
  }
});

it('uses the cubic projector on a regular twelve-chain in both families and small fields', () => {
  for (const [step, fields] of [
    [1, [4, 7, 25]],
    [-1, [2, 5, 8]],
  ] as const) {
    const row = {
      factors: ['a', 'b', 'c'].map((character) => ({ degree: 1, partition: [4], character })),
    };
    let lift: Source;
    if (step === 1) {
      lift = api.generalLinearCharacterExpression(api.rootdatum('gl', 12), row, [
        { degree: 1, partition: [12], element: api.symbolicConstant(1) },
      ]);
    } else {
      const element = api.symbolicElement('x', { fieldDegree: 2, norm: api.symbolicConstant(1) });
      lift = api.unitaryCharacterExpression(api.rootdatum('u', 12), row, [
        { degree: 1, partition: [12], element },
      ]);
    }
    const packet = intermediateTypeACharacter(lift, { kernelOrder: 2 });
    const formula = packet.orderedConstituent({
      order: 3,
      index: 1,
      determinantPermutation: [1, 2, 0],
      originPower: 0,
    });
    expect(formula.terms.some((term) => term.order === 3)).toBe(true);
    for (const fieldSize of fields) {
      const t = (fieldSize - step) / 3;
      const data = {
        fieldSize,
        character: [0, t, 2 * t],
        scalar: zero,
        eigenvalues: { x: zero },
        originPower: 0,
      };
      const [a, b, c] = packet.values(data);
      expect(a.add(b).add(c)).toEqual(one);
      expect(b).toEqual(c);
      expect(formula.polynomialValue(data)).toEqual(
        one.add(new CyclotomicHalfPolynomial([-1], 4)).scale(new Rational(1, 3)),
      );
      expect(a.add(b.scale(-1))).toEqual(new CyclotomicHalfPolynomial([1], 4));
    }
  }
}, 30000);

it('chooses a compatible scalar extension when the full inverse weight needs adjustment', () => {
  const row = intermediateTypeACharacter(principal(1, [[3]]), { kernelOrder: 3 });
  const input = { fieldSize: 5, character: [0, 1, 2] };
  expect(row.restriction(input).scalarWeight).toBe(-3n);
  expect(row.restriction({ ...input, character: [0, 1, 3] }).scalarWeight).toBe(0n);
});

// The full generator (0123) and its inverse have the same square. They select
// the same two compressed slots but only one translates the given residues by 1/4.
it('builds the intermediate projector over Q[q] and tests the full generator even after descent', () => {
  const selection = { order: 4, determinantPermutation: [1, 2, 3, 0], index: 0, originPower: 0 };
  for (const [step, fieldSize] of [
    [1, 5],
    [-1, 3],
  ] as const) {
    const packet = intermediateTypeACharacter(principal(step, [[4]]), { kernelOrder: 2 });
    const formula = packet.orderedConstituent(selection);
    expect(formula.order).toBe(2);
    expect(formula.stride).toBe(2);
    expect(
      new api.RationalLaurentPolynomial(
        formula.degree.numerator.mul(2),
        formula.degree.denominator,
      ).equals(packet.source.degree),
    ).toBe(true);
    expect(formula.characterConditions.at(-1)).toEqual({
      kind: 'determinant-self-twist',
      order: 4,
      permutation: selection.determinantPermutation,
    });
    const [identity, other] = formula.components;
    expect(identity.coefficient.equals(new api.RationalLaurentPolynomial(1, 2))).toBe(true);
    expect(other.coordinates.map((x) => x.sourceCoordinate)).toEqual([0, 1]);
    expect(other.order).toBe(2);
    if (step === 1) {
      expect(other.coefficient.equals(new api.RationalLaurentPolynomial(1, 2))).toBe(true);
      expect(other).toMatchObject({ gauss: { order: 2, power: 2 } });
    } else {
      expect(other.coefficient.equals(new api.RationalLaurentPolynomial(api.q, 2))).toBe(true);
      expect(other).toMatchObject({
        regularScalar: { order: 2, minusOnePower: 1, quadraticGauss: false },
      });
    }
    const point = { fieldSize, character: [0, 1, 2, 3], scalar: zero, eigenvalues: { b0: zero } };
    const first = one.add(q.scale(step)).scale(new Rational(1, 2));
    const second = one.add(q.scale(-step)).scale(new Rational(1, 2));
    expect(formula.polynomialValue(point)).toEqual(first);
    for (const change of [{ labelPower: 1 }, { originPower: -1 }, { index: 1 }]) {
      const alternate = packet.orderedConstituent({ ...selection, ...change });
      expect(alternate.polynomialValue(point)).toEqual(second);
      expect(
        alternate.components[1].coefficient.equals(
          new api.RationalLaurentPolynomial(
            other.coefficient.numerator.mul(-1),
            other.coefficient.denominator,
          ),
        ),
      ).toBe(true);
    }
    expect(() => formula.polynomialValue({ ...point, labelPower: 1 })).toThrow(/marks/);
    const inverse = packet.orderedConstituent({
      ...selection,
      determinantPermutation: [3, 0, 1, 2],
    });
    expect(() => inverse.polynomialValue(point)).toThrow(/translation/);
    const subgroup = packet.orderedConstituent({
      ...selection,
      order: 2,
      determinantPermutation: [2, 3, 0, 1],
    });
    expect(() => subgroup.polynomialValue(point)).toThrow(/full rational stabilizer/);
    expect(() => packet.orderedConstituent({ ...selection, index: 2 })).toThrow(/index/);
    expect(() => packet.orderedConstituent({ ...selection, labelPower: 2 })).toThrow(/label/);
  }
});
