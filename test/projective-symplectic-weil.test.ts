import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const zeroes = { fieldSize: 3, eigenvalues: { rho: 0, mu: 0 } };

it('computes the induced Weil row on the marked transvection and identity planes', () => {
  const catalog = a.projectiveSymplecticClassTypes(a.rootdatum('psp', 4), { scope: 'all' });
  const info = catalog.classInfo({
    primary: [],
    selfDual: [
      { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
      { root: 'minus', rank: 1, unipotentLabel: '11' },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const row = a.projectiveSymplecticWeilExpression(catalog.group, info.parameter);
  expect(row.branches.map((b) => [b.qMod4, String(b.degree), String(b.squareCoefficient)])).toEqual(
    [
      [1, 'q^2 + 1', 'q'],
      [3, 'q^2 + 1', '-q'],
    ],
  );
  // GAP3 U4(2).2 row 3 column 10. The even Wall rank is two on the
  // negative transvection plane and zero on the other plane.
  expect(row.specialize(zeroes)).toEqual({ fieldSize: 3n, degree: 10n, value: -3n });
  expect(
    row.specialize({ fieldSize: 5, eigenvalues: { mu: 0, rho: new a.Rational(1, 2) } }).value,
  ).toBe(5n);
  expect(() => row.specialize({ fieldSize: 2, eigenvalues: { rho: 0, mu: 0 } })).toThrow();
});

it('reads the two rational multiplicity forms independently of the geometric partition', () => {
  const catalog = a.projectiveSymplecticClassTypes(a.rootdatum('psp', 4), { scope: 'all' });
  // GAP3 U4(2).2 columns 6 and 5, with centralizers 108 and 216.
  for (const [label, expected] of [
    ['22(11)', 4n],
    ['22(2)', -2n],
  ] as const) {
    const info = catalog.classInfo({
      primary: [],
      selfDual: [{ root: 'plus', rank: 2, unipotentLabel: label }],
      multiplierSquareClass: 'square',
      scalarOrder: 1,
    });
    const row = a.projectiveSymplecticWeilExpression(catalog.group, info.parameter);
    expect(row.specialize(zeroes).value).toBe(expected);
  }
});

it('keeps the nonsquare coset zero and validates class existence before returning it', () => {
  const catalog = a.projectiveSymplecticClassTypes(a.rootdatum('psp', 4), { scope: 'all' });
  const info = catalog.classInfo({
    primary: [],
    selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel: '2(2)' }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const row = a.projectiveSymplecticWeilExpression(catalog.group, info.parameter);
  expect(row.multiplierSquareClass).toBe('nonsquare');
  expect(
    row.specialize({
      fieldSize: 3,
      eigenvalues: { mu: new a.Rational(1, 2), rho: new a.Rational(1, 4) },
    }).value,
  ).toBe(0n);
  expect(() => row.specialize(zeroes)).toThrow();
});

it('uses one common square root and both signed quadratic characters on the free primary part', () => {
  const multiplier = a.symbolicElement('mu', { fieldDegree: 1 });
  const row = a.projectiveSymplecticWeilExpression(a.rootdatum('psp', 6), {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier,
    cycles: [
      { length: 2, sign: 1, multiplicity: 1, element: a.symbolicElement('x', { fieldDegree: 2 }) },
      {
        length: 1,
        sign: -1,
        multiplicity: 1,
        element: a.symbolicElement('z', { fieldDegree: 2, norm: multiplier }),
      },
    ],
  });
  expect(row.quadraticArguments.map((t) => String(t.order))).toEqual(['q^2 - 1', 'q + 1']);
  // At q=3 both generators are nonsquares in their cyclic groups. The
  // anisotropic cycle contributes a minus. Reversing the root changes neither sum.
  const base = { mu: 0, x: new a.Rational(1, 8), z: new a.Rational(1, 4) };
  expect(row.specialize({ fieldSize: 3, eigenvalues: base })).toEqual({
    fieldSize: 3n,
    degree: 26n,
    value: -2n,
  });
  expect(
    row.specialize({
      fieldSize: 3,
      eigenvalues: { mu: 0, x: new a.Rational(5, 8), z: new a.Rational(3, 4) },
    }).value,
  ).toBe(-2n);
});

it('calibrates the rank-three Wall sign against S6(3).2 row 3 columns 13 and 14', () => {
  for (const [small, large, value] of [
    ['2(11)', '1111', -9n],
    ['11', '211(11)', 3n],
  ] as const) {
    const row = a.projectiveSymplecticWeilExpression(a.rootdatum('psp', 6), {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [],
      selfDualBlocks: [
        {
          rank: 1,
          element: a.symbolicConstant(-1),
          unipotentClass: { characteristic: 0, label: small },
        },
        {
          rank: 2,
          element: a.symbolicConstant(1),
          unipotentClass: { characteristic: 0, label: large },
        },
      ],
    });
    expect(row.specialize({ fieldSize: 3, eigenvalues: {} })).toEqual({
      fieldSize: 3n,
      degree: 26n,
      value,
    });
  }
});
