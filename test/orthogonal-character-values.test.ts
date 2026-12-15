import { expect, it, vi } from 'vitest';
import * as a from '../src/index.js';
import type { EigenvalueExpression, OrthogonalJordanCharacter } from '../src/index.js';
import * as fields from '../src/unipotent/FiniteField.js';

const unit = a.symbolicConstant(1);
const x = a.symbolicElement('x', { fieldDegree: 1 });
const factor = (
  degree: number,
  sign: 1 | -1,
  partition: readonly number[],
): OrthogonalJordanCharacter => ({ factors: [{ degree, sign, partition, character: 'eta' }] });
const identity = (dimension: number) => {
  const G = a.rootdatum('so', dimension);
  if (dimension % 2) {
    return a.oddOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
      primary: [],
      plusOne: { rank: (dimension - 1) / 2 },
    }).parameter;
  }
  return a.evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: dimension / 2, form: 'split' },
  }).parameter;
};
const power = (e: number): EigenvalueExpression =>
  e === 0
    ? { kind: 'constant', value: 1 }
    : e === 1
      ? x.expression
      : { kind: 'power', value: x.expression, exponent: e };
// The order of summands is immaterial. Keep coefficients attached to their typed arguments.
const table = (f: a.OrthogonalCharacterExpression) => {
  const exponent = (args: readonly EigenvalueExpression[]) => {
    const first = args[0];
    if (first.kind === 'power') {
      return first.exponent;
    }
    if (first.kind === 'constant') {
      return 0;
    }
    return 1;
  };
  return [...f.terms]
    .sort((u, v) => exponent(u.theta.argument) - exponent(v.theta.argument))
    .map((term) => [term.theta.argument, String(term.coefficient)]);
};
const coeff = (p: a.ValuePolynomial) =>
  Array.from({ length: p.degree + 1 }, (_, i) => String(p.coefficient(i)));

it('recovers the split and anisotropic PGL2 rows in SO3, with eta formal', () => {
  const G = a.rootdatum('so', 3);
  const split = {
    kind: 'odd-orthogonal' as const,
    stratum: 'semisimple-cycles' as const,
    cycles: [{ length: 1, sign: 1 as const, multiplicity: 1, element: x }],
    plusOne: { rank: 0 },
  };
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: unit });
  const anisotropic = {
    ...split,
    cycles: [{ length: 1, sign: -1 as const, multiplicity: 1, element: z }],
  };
  const positive = a.orthogonalCharacterExpression(G, factor(1, 1, [1]), split);
  const negative = a.orthogonalCharacterExpression(G, factor(1, -1, [1]), anisotropic);
  expect(coeff(positive.degree)).toEqual(['1', '1']);
  expect(coeff(negative.degree)).toEqual(['-1', '1']);
  expect(table(positive)).toEqual([
    [[power(-1)], '1'],
    [[power(1)], '1'],
  ]);
  expect(negative.terms.map((t) => String(t.coefficient))).toEqual(['-1', '-1']);
  expect(negative.terms.map((t) => t.theta.argument)).toEqual([
    [z.expression],
    [{ kind: 'power', value: z.expression, exponent: -1 }],
  ]);
  const u = a
    .oddOrthogonalClassTypes(G, { scope: 'all' })
    .classInfo({ primary: [], plusOne: { rank: 1, unipotentLabel: '2' } }).parameter;
  expect(
    a.orthogonalCharacterExpression(G, factor(1, 1, [1]), u).terms[0].coefficient.equals(1),
  ).toBe(true);
  expect(
    a.orthogonalCharacterExpression(G, factor(1, -1, [1]), u).terms[0].coefficient.equals(-1),
  ).toBe(true);
  const miss = a.orthogonalCharacterExpression(G, factor(1, -1, [1]), split);
  expect(miss.terms).toHaveLength(0);
  expect(
    miss.specialize({ fieldSize: 5, eigenvalues: { x: new a.Rational(1, 4) }, character: [1] })
      .value.isZero,
  ).toBe(true);
});

it('counts invariant isotropic three-spaces on mixed SO7 classes', () => {
  const G = a.rootdatum('so', 7);
  for (const [partition, weights] of [
    [
      [1, 1, 1],
      ['1', 'q^2 + q + 1', 'q^2 + q + 1', '1'],
    ],
    [
      [2, 1],
      ['1', 'q + 1', 'q + 1', '1'],
    ],
    [[3], ['1', '1', '1', '1']],
  ] as const) {
    const p = {
      kind: 'odd-orthogonal' as const,
      stratum: 'semisimple-cycles' as const,
      cycles: [
        { length: 1, sign: 1 as const, multiplicity: 3, element: x, unipotentPartition: partition },
      ],
      plusOne: { rank: 0 },
    };
    const f = a.orthogonalCharacterExpression(G, factor(1, 1, [3]), p);
    expect(table(f)).toEqual([-3, -1, 1, 3].map((e, i) => [[power(e)], weights[i]]));
  }
});

it('keeps both dual SO6 orientations and their mixed coefficients', () => {
  const G = a.rootdatum('so', 6);
  const p = {
    kind: 'even-orthogonal' as const,
    stratum: 'semisimple-cycles' as const,
    cycles: [
      { length: 1, sign: 1 as const, multiplicity: 3, element: x, unipotentPartition: [2, 1] },
    ],
    orientation: 'even' as const,
  };
  const even = a.orthogonalCharacterExpression(G, factor(1, 1, [3]), p);
  const odd = a.orthogonalCharacterExpression(G, { ...factor(1, 1, [3]), orientation: 'odd' }, p);
  expect(table(even)).toEqual([
    [[power(-1)], 'q + 1'],
    [[power(3)], '1'],
  ]);
  expect(table(odd)).toEqual([
    [[power(-3)], '1'],
    [[power(1)], 'q + 1'],
  ]);
  const moved = a.orthogonalCharacterExpression(G, factor(1, 1, [3]), { ...p, orientation: 'odd' });
  expect(table(moved)).toEqual(table(odd));
});

it('gets exact degrees for linear and unitary non-torus Levis without choosing q', () => {
  const G = a.rootdatum('so', 5);
  const positive = a.orthogonalCharacterExpression(G, factor(1, 1, [2]), identity(5));
  const negative = a.orthogonalCharacterExpression(G, factor(1, -1, [2]), identity(5));
  expect(coeff(positive.degree)).toEqual(['1', '1', '1', '1']);
  expect(coeff(negative.degree)).toEqual(['-1', '1', '-1', '1']);
  expect(positive.terms).toHaveLength(1);
  expect(coeff(positive.terms[0].coefficient)).toEqual(coeff(positive.degree));
  expect(coeff(negative.terms[0].coefficient)).toEqual(coeff(negative.degree));
});

it('includes the nonsplit total Frobenius and both SO4− regular orientations', () => {
  const G = a.rootdatum('so-', 4);
  const z = a.symbolicElement('z', { fieldDegree: 4, norm: unit, normToDegree: 2 });
  for (const orientation of ['even', 'odd'] as const) {
    const f = a.orthogonalCharacterExpression(G, factor(2, -1, [1]), {
      kind: 'even-orthogonal',
      stratum: 'semisimple-cycles',
      orientation,
      cycles: [{ length: 2, sign: -1, multiplicity: 1, element: z }],
    });
    expect(f.coset).toBe(G);
    expect(f.degree.equals(a.q.pow(2).sub(1))).toBe(true);
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(['-1', '-1']);
    const actual = f.specialize({
      fieldSize: 3,
      eigenvalues: { z: new a.Rational(1, 10) },
      character: [1],
    }).value;
    const c = a.CyclotomicNumber.rootOfUnity(10, orientation === 'even' ? 3 : 1);
    expect(actual.equals(c.add(c.conjugate()).neg())).toBe(true);
  }
});

it('retains distinct rational labels and rejects a colliding dual parameter before evaluation', () => {
  const G = a.rootdatum('so', 7);
  const cat = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  const rows = ['2,2(11)', '2,2(2)'].map((unipotentLabel) =>
    a.orthogonalCharacterExpression(
      G,
      factor(1, 1, [3]),
      cat.classInfo({
        primary: [],
        plusOne: { rank: 1 },
        minusOne: { rank: 2, form: 'nonsplit', unipotentLabel },
      }).parameter,
    ),
  );
  expect(rows[0].parameter).not.toEqual(rows[1].parameter);
  expect(rows[0].terms).toEqual(rows[1].terms);
  expect(() => rows[0].specialize({ fieldSize: 3, eigenvalues: {}, character: [1] })).toThrow(
    /orbit/,
  );
  expect(() => rows[0].specialize({ fieldSize: 4, eigenvalues: {}, character: [1] })).toThrow(
    /characteristic/,
  );
});

it('constructs the public formula with no numerical field input', () => {
  const spy = vi.spyOn(fields, 'finiteField').mockImplementation(() => {
    throw new Error('q selected');
  });
  try {
    const f = a.orthogonalCharacterExpression(a.rootdatum('so', 8), factor(1, 1, [4]), identity(8));
    expect(f.characterCoordinates.map((c) => String(c.modulus))).toEqual(['q - 1']);
    expect(f.characterConditions).toContainEqual({
      kind: 'full-reciprocal-orbit',
      coordinate: 0,
      degree: 1,
      sign: 1,
    });
    expect(Object.isFrozen(f)).toBe(true);
  } finally {
    spy.mockRestore();
  }
});

it('retains the GL2 Steinberg source on a mixed reciprocal pair in SO5', () => {
  const G = a.rootdatum('so', 5);
  for (const [partition, coefficients] of [
    [
      [1, 1],
      ['q', 'q + 1', 'q'],
    ],
    [[2], ['0', '1', '0']],
  ] as const) {
    const p = {
      kind: 'odd-orthogonal' as const,
      stratum: 'semisimple-cycles' as const,
      cycles: [
        { length: 1, sign: 1 as const, multiplicity: 2, element: x, unipotentPartition: partition },
      ],
      plusOne: { rank: 0 },
    };
    const f = a.orthogonalCharacterExpression(G, factor(1, 1, [1, 1]), p);
    const expected = [-2, 0, 2].flatMap((k, i) =>
      coefficients[i] === '0' ? [] : [[[power(k)], coefficients[i]]],
    );
    expect(table(f)).toEqual(expected);
    expect(f.degree.equals(a.q.mul(a.q.add(1)).mul(a.q.pow(2).add(1)))).toBe(true);
  }
});

it('keeps ordinary norms and alternating unitary determinant transport on a positive two-cycle', () => {
  const G = a.rootdatum('so', 5),
    b = a.symbolicElement('b', { fieldDegree: 2 });
  const p = {
    kind: 'odd-orthogonal' as const,
    stratum: 'semisimple-cycles' as const,
    cycles: [{ length: 2, sign: 1 as const, multiplicity: 1, element: b }],
    plusOne: { rank: 0 },
  };
  const linear = a.orthogonalCharacterExpression(G, factor(1, 1, [2]), p);
  const unitary = a.orthogonalCharacterExpression(G, factor(1, -1, [2]), p);
  const N: EigenvalueExpression = { kind: 'norm', value: b.expression, fromDegree: 2, toDegree: 1 };
  expect(linear.terms.map((t) => t.theta.argument)).toEqual([
    [N],
    [{ kind: 'power', value: N, exponent: -1 }],
  ]);
  const quotient: EigenvalueExpression = {
    kind: 'product',
    factors: [
      b.expression,
      { kind: 'power', value: { kind: 'frobenius', value: b.expression, power: 1 }, exponent: -1 },
    ],
  };
  expect(unitary.terms).toHaveLength(2);
  // The positive two-cycle has split rank one in rank-two SO. Its
  // Deligne–Lusztig degree is negative, hence the irreducible uses −R.
  expect(unitary.terms.every((t) => t.coefficient.equals(-1))).toBe(true);
  expect(unitary.terms.map((t) => t.theta.argument)).toContainEqual([quotient]);
});
