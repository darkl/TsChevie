import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { fixedTorusLattice } from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { formalArgumentsKey } from './fixtures/verify-projective-linear-expressions.ts';

function atom(name: string, degree: number = 1): api.EigenvalueExpression {
  return { kind: 'eigenvalue', name, degree };
}

function power(value: api.EigenvalueExpression, exponent: number): api.EigenvalueExpression {
  return { kind: 'power', value, exponent };
}

function product(...factors: readonly api.EigenvalueExpression[]): api.EigenvalueExpression {
  return { kind: 'product', factors };
}

it('returns the exact original-lattice rank-one regular Weyl sum', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2));
  const profile = {
    primary: [{ degree: 1, sign: 1 as const }],
    multiplierSquareClass: 'nonsquare' as const,
    scalarOrder: 1 as const,
  };
  const f = catalog.expression([], profile);
  const expected = [
    [product(power(atom('x1'), 2), power(atom('mu'), -1))],
    [product(power(atom('x1'), -2), atom('mu'))],
  ]
    .map(formalArgumentsKey)
    .sort();
  expect(f.terms.map((term) => formalArgumentsKey(term.theta.argument)).sort()).toEqual(expected);
  expect(f.terms.map((term) => term.coefficient.toJSON())).toEqual([
    { valuation: 0, coefficients: ['1'] },
    { valuation: 0, coefficients: ['1'] },
  ]);
  expect(f.coordinateWeights).toEqual([[1]]);
  expect(f.coveringWeights).toEqual([[2, -1]]);
  expect(f.group).toBe(catalog.group);
  expect(f.classInfo.profile).toEqual(catalog.classInfo(profile).profile);
  expect(api.deligneLusztigExpression(catalog.group, [], f.parameter).terms).toEqual(f.terms);
});

it('merges scalar-stabilized regular lifts once and agrees with a scalar-trivial GSp character', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2));
  const original = catalog.expression([], {
    primary: [{ degree: 1, sign: 1 }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const parameter: api.ProjectiveSymplecticParameter = {
    ...original.parameter,
    multiplier: api.symbolicConstant(-1),
    cycles: [{ length: 1, sign: 1, element: api.symbolicConstant(1) }],
  };
  const f = api.deligneLusztigExpression(catalog.group, [], parameter);
  expect(f.terms).toHaveLength(1);
  expect(f.terms[0].coefficient.toJSON()).toEqual({ valuation: 0, coefficients: ['2'] });
  expect(f.terms[0].theta.argument).toEqual([{ kind: 'constant', value: -1 }]);
  const mark = { fieldSize: 3, eigenvalues: {} };
  expect(f.specialize(mark).value.equals(2)).toBe(true);
  expect(f.specialize({ ...mark, character: [1] }).value.equals(-2)).toBe(true);
  const cover = api.deligneLusztigExpression(api.rootdatum('csp', 2), [], {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    multiplier: parameter.multiplier,
    cycles: parameter.cycles,
  });
  expect(cover.terms).toHaveLength(2);
  expect(
    cover
      .specialize({ ...mark, character: [2, -1] })
      .value.equals(f.specialize({ ...mark, character: [1] }).value),
  ).toBe(true);
  expect(f.specialize(mark).terms).toHaveLength(1);
});

it('projects the four distinct rank-two points rather than summing scalar lifts again', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4));
  const original = catalog.expression([], {
    primary: [
      { degree: 1, sign: 1 },
      { degree: 1, sign: 1 },
    ],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const f = api.deligneLusztigExpression(catalog.group, [], {
    ...original.parameter,
    cycles: [
      { length: 1, sign: 1, element: api.symbolicConstant(1) },
      { length: 1, sign: 1, element: api.symbolicConstant(-1) },
    ],
  });
  const mu = atom('mu'),
    minus: api.EigenvalueExpression = { kind: 'constant', value: -1 };
  const expected = [
    [power(mu, -1), minus],
    [power(mu, -1), product(minus, mu)],
    [mu, minus],
    [mu, product(minus, power(mu, -1))],
  ]
    .map(formalArgumentsKey)
    .sort();
  expect(f.terms.map((term) => formalArgumentsKey(term.theta.argument)).sort()).toEqual(expected);
  expect(f.terms.every((term) => term.coefficient.equals(2))).toBe(true);
  const mark = { fieldSize: 5, eigenvalues: { mu: new api.Rational(1, 4) } };
  expect(f.specialize(mark).terms).toHaveLength(4);
  expect(f.specialize(mark).value.equals(8)).toBe(true);
});

it('checks mixed signed cycles, nonsquare multipliers and finite adjoint character lattices in rank three', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 6));
  const profile = {
    primary: [
      { degree: 2, sign: 1 as const },
      { degree: 1, sign: -1 as const },
    ],
    multiplierSquareClass: 'nonsquare' as const,
    scalarOrder: 1 as const,
  };
  const f = catalog.expression([0, 2], profile);
  expect(f.terms).toHaveLength(8);
  expect(f.terms.every((term) => term.coefficient.equals(1))).toBe(true);
  expect(f.coordinateWeights).toEqual(identity(3));
  const presentation = api.torusCharacterPresentation(f);
  const lattice = fixedTorusLattice(f.torus.F, 5n);
  expect(presentation.specialize(5).order).toBe(lattice.order);
  expect(presentation.specialize(5).order).toBe(144n);
  const cover = api.deligneLusztigExpression(catalog.coveringGroup, [0, 2], {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    cycles: f.parameter.cycles,
    multiplier: f.parameter.multiplier,
  });
  const mark = {
    fieldSize: 5,
    eigenvalues: {
      mu: new api.Rational(1, 4),
      x1: new api.Rational(1, 24),
      x2: new api.Rational(1, 12),
    },
  };
  const character = [1, 2, -1];
  const natural = multiply([character], f.coveringWeights)[0];
  expect(natural.slice(0, 3).reduce((sum, value) => sum + value, 2 * natural[3])).toBe(0);
  const finite = fixedTorusLattice(cover.torus.F, 5n);
  expect(finite.order).toBe(4n * lattice.order);
  const extendingCharacter = api
    .torusCharacterPresentation(cover)
    .specialize(5)
    .argumentExponents(natural);
  expect(
    cover
      .specialize({ ...mark, character: extendingCharacter })
      .value.equals(f.specialize({ ...mark, character }).value),
  ).toBe(true);
  const a = atom('x1', 2),
    b = atom('x2', 2),
    mu = atom('mu');
  const fb: api.EigenvalueExpression = { kind: 'frobenius', value: b, power: 1 };
  const positive = [
    [b, fb],
    [fb, b],
    [product(mu, power(b, -1)), product(mu, power(fb, -1))],
    [product(mu, power(fb, -1)), product(mu, power(b, -1))],
  ];
  const expected = [a, product(mu, power(a, -1))].flatMap((negative) =>
    positive.map(([seed, next]) => [
      product(power(negative, 2), power(mu, -1)),
      product(seed, power(negative, -1)),
      product(next, power(seed, -1)),
    ]),
  );
  expect(f.terms.map((term) => formalArgumentsKey(term.theta.argument)).sort()).toEqual(
    expected.map(formalArgumentsKey).sort(),
  );
  expect(f.torus.parent).toBe(catalog.coset);
});

it('validates scalar and field branches even for a genuinely empty torus intersection', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2));
  const profile = {
    primary: [{ degree: 1, sign: 1 as const }],
    multiplierSquareClass: 'nonsquare' as const,
    scalarOrder: 2 as const,
  };
  const miss = catalog.expression([0], profile);
  expect(miss.terms).toEqual([]);
  expect(miss.classExists(3)).toBe(true);
  expect(
    miss
      .specialize({ fieldSize: 3, eigenvalues: { mu: new api.Rational(1, 2), x1: 0 } })
      .value.equals(0),
  ).toBe(true);
  expect(() =>
    miss.specialize({ fieldSize: 3, eigenvalues: { mu: 0, x1: new api.Rational(1, 4) } }),
  ).toThrow();
  expect(() => miss.specialize({ fieldSize: 4, eigenvalues: { mu: 0, x1: 0 } })).toThrow();
});
