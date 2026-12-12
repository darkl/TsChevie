import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyEvenUnitaryReturn,
  verifyOddUnitaryReturn,
  verifyUnitaryMixedAllocation,
  verifyUnitaryMiss,
} from './fixtures/verify-unitary-expressions.ts';

it('matches the nine GL3(q²) coefficients on the degree-two U6 family', () =>
  verifyEvenUnitaryReturn(api));
it('matches the nine U3(q³) coefficients on the degree-three U9 family', () =>
  verifyOddUnitaryReturn(api));
it('distinguishes the two U4 × GL2 allocations on the marked U8 torus (4,2,2)', () =>
  verifyUnitaryMixedAllocation(api));
it('keeps an empty (3,1) intersection distinct from a missing period-two primary', () =>
  verifyUnitaryMiss(api));

it('keeps norm domains and inverse Frobenius phases in marked torus order', () => {
  const G = api.rootdatum('u', 5);
  const catalog = api.unitaryClassTypes(G);
  const f = catalog.expression([1], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
  expect(f.coset).toBe(G);
  expect(f.group).toBe(G.W);
  expect(f.weightFrame).toEqual(catalog.weightFrame);
  expect(f.coordinateWeights).toEqual([catalog.weightFrame[0], catalog.weightFrame[1]]);
  expect(f.elements).toEqual(f.classInfo.parameter.primary.map((p) => p.element));
  const [x, y] = f.elements.map((e) => e.expression);
  const inverseF = (value: api.EigenvalueExpression) => ({
    kind: 'power',
    exponent: -1,
    value: { kind: 'frobenius', power: 1, value },
  });
  const pairs = [x, inverseF(x)].flatMap((a) =>
    [y, inverseF(y), { kind: 'frobenius', power: 2, value: y }].map((b) => [a, b]),
  );
  expect(f.terms.map((t) => t.theta.argument)).toEqual(pairs);
  expect(f.terms.every((t) => t.coefficient.equals(new api.LaurentPolynomial([1])))).toBe(true);
  for (const element of [f.elements[1], f.coordinates[1]]) {
    expect(element.constraints).toEqual([
      {
        kind: 'norm',
        fromDegree: 6,
        toDegree: 3,
        value: element.expression,
        equals: { kind: 'constant', value: 1 },
      },
    ]);
  }
  expect(f.elements[0].constraints).toEqual([]);
  expect(f.conditions).toContainEqual({ kind: 'not-equal', left: x, right: inverseF(x) });
  expect(f.conditions).toContainEqual({ kind: 'not-equal', left: y, right: inverseF(y) });
  const swapped = catalog.expression([0, 1, 0], f.classInfo.profile);
  expect(swapped.terms.map((t) => t.theta.argument)).toEqual(
    [y, inverseF(y), { kind: 'frobenius', power: 2, value: y }].flatMap((b) =>
      [x, inverseF(x)].map((a) => [b, a]),
    ),
  );
});

it('assigns the two-cycle to either of two different degree-one eigenspaces', () => {
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 5));
  const f = catalog.expression([1, 2, 1], {
    primary: [
      { degree: 1, partition: [1, 1] },
      { degree: 1, partition: [2, 1] },
    ],
  });
  const [a, b] = f.elements.map((e) => e.expression);
  // U2(11) on the 2-cycle gives q+1. The U3(21) all-singleton row
  // gives 1−2q. The other allocation uses U2's 1−q and U3's 1.
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [a, b, b, b],
    [b, a, a, b],
    [b, a, b, a],
    [b, b, a, a],
  ]);
  expect(f.terms.map((t) => t.coefficient.toJSON())).toEqual(
    [
      [1, -1, -2],
      [1, -1],
      [1, -1],
      [1, -1],
    ].map((c) => new api.LaurentPolynomial(c).toJSON()),
  );
  expect(() => catalog.expression([1, 2, 1], f.classInfo.profile, 3)).toThrow(/maximumTerms/);
  expect(() => f.specialize({ fieldSize: 3, eigenvalues: { x1: 0, x2: 0 } })).toThrow(RangeError);
});

it('tracks the norm to the quadratic field in both determinant transports', () => {
  const odd = api
    .unitaryClassTypes(api.rootdatum('u', 3))
    .expression([0], { primary: [{ degree: 3, partition: [1] }] });
  const norm = { kind: 'norm', value: odd.elements[0].expression, fromDegree: 6, toDegree: 2 };
  expect(odd.determinant).toEqual(norm);
  const even = api
    .unitaryClassTypes(api.rootdatum('u', 4))
    .expression([0], { primary: [{ degree: 4, partition: [1] }] });
  const b = { kind: 'norm', value: even.elements[0].expression, fromDegree: 4, toDegree: 2 };
  expect(even.determinant).toEqual({
    kind: 'product',
    factors: [b, { kind: 'power', exponent: -1, value: { kind: 'frobenius', value: b, power: 1 } }],
  });
  expect(even.terms).toHaveLength(4);
  expect(
    odd
      .specialize({ fieldSize: 2, eigenvalues: { x1: new api.Rational(1, 9) } })
      .determinant.equals(api.CyclotomicNumber.rootOfUnity(3, 1)),
  ).toBe(true);
  expect(
    even
      .specialize({ fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 80) } })
      .determinant.equals(api.CyclotomicNumber.rootOfUnity(4, -1)),
  ).toBe(true);
});

it('preserves a supplied norm inside theta, including its inverse conjugate', () => {
  const G = api.rootdatum('u', 2);
  const y = api.symbolicElement('y', { fieldDegree: 4 });
  const norm = { kind: 'norm', value: y.expression, fromDegree: 4, toDegree: 2 } as const;
  const x = { ...y, expression: norm, field: { degree: 2 } };
  const f = api.deligneLusztigExpression(G, [], {
    kind: 'unitary',
    primary: [{ degree: 2, partition: [1], element: x }],
  });
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [norm],
    [{ kind: 'power', value: { kind: 'frobenius', value: norm, power: 1 }, exponent: -1 }],
  ]);
  const choices = { fieldSize: 3, eigenvalues: { y: new api.Rational(1, 80) } };
  expect(f.specialize({ ...choices, character: [1] }).value.toString()).toBe('0');
  expect(
    f
      .specialize({ ...choices, character: [2] })
      .value.equals(api.CyclotomicNumber.rootOfUnity(4).mul(2)),
  ).toBe(true);
});

it('requires disjoint inverse-Frobenius orbits and allows two distinct reciprocal primaries', () => {
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 4));
  const pair = { degree: 2, partition: [1] };
  const f = catalog.expression([], { primary: [pair, pair] });
  expect(f.classExists(3)).toBe(true);
  // In F9× the orbit of 1/8 is {1/8,5/8}, whereas −1/8 lies in the other orbit.
  const at = (power: number) =>
    f.specialize({
      fieldSize: 3,
      eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(power, 8) },
    });
  expect(() => at(5)).toThrow(RangeError);
  expect(at(-1).value.toString()).toBe('8');
  const duplicate = f.parameter.primary[0];
  expect(() =>
    api.deligneLusztigExpression(catalog.coset, [], {
      kind: 'unitary',
      primary: [duplicate, duplicate],
    }),
  ).toThrow(/distinct/);
});

it('validates the ambient coset, mark fields, exact periods and odd return norms', () => {
  const G = api.rootdatum('u', 3);
  const f = api.unitaryClassTypes(G).expression([0], { primary: [{ degree: 3, partition: [1] }] });
  const marked = f.parameter.primary[0];
  expect(() => api.deligneLusztigExpression(api.spets(G.W), [0], f.parameter)).toThrow(/unitary/);
  expect(() => api.deligneLusztigExpression(api.rootdatum('su', 3), [0], f.parameter)).toThrow(
    /unitary/,
  );
  const wrong = (element: api.SymbolicElement) =>
    api.deligneLusztigExpression(G, [0], { kind: 'unitary', primary: [{ ...marked, element }] });
  expect(() => wrong(api.symbolicElement('a', { fieldDegree: 6 }))).toThrow(/norm/);
  expect(() =>
    wrong(api.symbolicElement('a', { fieldDegree: 2, norm: api.symbolicConstant(1) })),
  ).toThrow(/field/);
  expect(() => f.specialize({ fieldSize: 2, eigenvalues: { x1: new api.Rational(1, 7) } })).toThrow(
    /norm/,
  );
  expect(() => f.specialize({ fieldSize: 2, eigenvalues: { x1: new api.Rational(1, 3) } })).toThrow(
    /regularity/,
  );
});

// Compare with the independent embedded torus intersection at q. The
// centralizer reports all geometric factors of a nontrivial return cycle.
for (const [n, q, degree, partition, word, order, exponent, label] of [
  [1, 2, 1, [1], [], 3, 1, '1'],
  [2, 3, 2, [1], [], 8, 2, '1'],
  [3, 2, 3, [1], [0], 9, 3, '1'],
  [3, 2, 1, [2, 1], [0], 3, 1, '21'],
  [4, 3, 2, [2], [0], 8, 2, '2,2'],
  [4, 3, 4, [1], [0], 80, 4, '1'],
  [6, 3, 2, [2, 1], [1, 0], 8, 2, '21,21'],
] as const) {
  it(`recovers the embedded U${n}(${q}) character on the period-${degree} class ${label}`, () => {
    const G = api.rootdatum('u', n);
    const f = api.unitaryClassTypes(G).expression(word, { primary: [{ degree, partition }] });
    const points = Array.from(
      { length: n },
      (_, j) => new api.Rational((-q) ** (j % degree), order),
    );
    const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, api.ss(G.W, points), q));
    const selected = mixed.classes.findIndex((c) => c.representative.name === label);
    expect(selected).toBeGreaterThanOrEqual(0);
    const reference = api.deligneLusztigMixedValue(mixed, f.torus, selected, {
      character: f.coordinateWeights[0].map((i) => exponent * i),
    });
    expect(
      f.terms.map((t) => api.CyclotomicHalfPolynomial.of(t.coefficient).toCanonical(1)),
    ).toEqual(reference.terms.map((t) => t.green.toCanonical(1)));
    const actual = f.specialize({
      fieldSize: q,
      eigenvalues: { x1: new api.Rational(1, order) },
      character: [exponent],
    });
    expect(actual.value.equals(reference.value)).toBe(true);
  });
}
