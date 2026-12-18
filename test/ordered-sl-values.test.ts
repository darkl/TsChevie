import { expect, it } from 'vitest';
import * as a from '../src/index.js';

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
      const value = f.specialize({ fieldSize: 3, character: [2], eigenvalues: {} });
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
