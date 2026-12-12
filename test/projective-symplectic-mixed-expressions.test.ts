import {
  verifyProjectiveSymplecticMixedExpressions,
  verifyEvenProjectiveSymplecticMixedExpressions,
} from './fixtures/verify-projective-symplectic-mixed-expressions.ts';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { multiply } from '../src/algebra/Matrix.js';
import { formalArgumentsKey } from './fixtures/verify-projective-linear-expressions.ts';

function signedElement(value: api.SymbolicElement): api.SymbolicElement {
  return {
    ...value,
    expression: { kind: 'product', factors: [{ kind: 'constant', value: -1 }, value.expression] },
  };
}

for (const sign of [1, -1] as const) {
  it('uses the exact GL/U mixed Green coefficient at sign ' + sign, () => {
    const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
    const profile = {
      primary: [{ degree: 1, sign, partition: [1, 1] }],
      selfDual: [],
      multiplierSquareClass: 'square' as const,
      scalarOrder: 1 as const,
    };
    const semisimple = catalog.expression([1], profile);
    const regular = catalog.expression([1], {
      ...profile,
      primary: [{ degree: 1, sign, partition: [2] }],
    });
    // GL2's nonsplit torus has signed degree 1-q; U2's has degree q+1.
    const expected = api.q.mul(-sign).add(1);
    expect(semisimple.terms).toHaveLength(2);
    expect(semisimple.terms.map((term) => term.coefficient.toJSON())).toEqual([
      expected.toJSON(),
      expected.toJSON(),
    ]);
    expect(regular.terms).toHaveLength(2);
    const a = regular.parameter.lift.cycles[0].element.expression;
    const mu = regular.parameter.lift.multiplier;
    expect(mu).toBeDefined();
    if (mu === undefined) {
      throw new Error('Missing GSp multiplier');
    }
    const ratio: api.EigenvalueExpression = {
      kind: 'product',
      factors: [
        { kind: 'power', value: a, exponent: 2 },
        { kind: 'power', value: mu.expression, exponent: -1 },
      ],
    };
    const inverse: api.EigenvalueExpression = { kind: 'power', value: ratio, exponent: -1 };
    let expectedArguments: readonly (readonly api.EigenvalueExpression[])[] = [
      [ratio, { kind: 'constant', value: 1 }],
      [inverse, { kind: 'constant', value: 1 }],
    ];
    if (sign === -1) {
      expectedArguments = [
        [ratio, inverse],
        [inverse, ratio],
      ];
    }
    expect(regular.terms.map((term) => formalArgumentsKey(term.theta.argument)).sort()).toEqual(
      expectedArguments.map(formalArgumentsKey).sort(),
    );

    expect(regular.terms.every((term) => term.coefficient.equals(1))).toBe(true);
    expect(api.deligneLusztigExpression(catalog.group, [1], regular.parameter).terms).toEqual(
      regular.terms,
    );
    expect(regular.parameter.lift.cycles[0].unipotentPartition).toEqual([2]);
    const mark = { fieldSize: 7, eigenvalues: { mu: 0, x1: new api.Rational(1, 6) } };
    if (sign === -1) {
      mark.eigenvalues.x1 = new api.Rational(1, 8);
    }
    const cover = api.deligneLusztigExpression(catalog.coveringGroup, [1], regular.parameter.lift);
    const natural = multiply([[1, -1]], regular.coveringWeights)[0];
    const character = api
      .torusCharacterPresentation(cover)
      .specialize(7)
      .argumentExponents(natural);
    expect(
      regular
        .specialize({ ...mark, character: [1, -1] })
        .value.equals(cover.specialize({ ...mark, character }).value),
    ).toBe(true);
    expect(natural.slice(0, 2).reduce((sum, value) => sum + value, 2 * natural[2])).toBe(0);
    expect(regular.classInfo.profile).toEqual(catalog.classInfo(regular.parameter.profile).profile);
    expect(Object.isFrozen(regular.parameter.lift.cycles)).toBe(true);
  });
}

it('uses the Jordan-preserving scalar subgroup and combines actual projective points once', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, sign: -1 as const, partition: [2] },
      { degree: 1, sign: -1 as const, partition: [1, 1] },
    ],
    selfDual: [],
    multiplierSquareClass: 'nonsquare' as const,
    scalarOrder: 1 as const,
  };
  const info = catalog.classInfo(profile);
  const seed = api.symbolicElement('a', { fieldDegree: 2, norm: api.symbolicConstant(-1) });
  const parameter = {
    ...info.parameter,
    lift: {
      ...info.parameter.lift,
      multiplier: api.symbolicConstant(-1),
      cycles: info.parameter.lift.cycles.map((cycle, i) => {
        let element = seed;
        if (i === 1) {
          element = signedElement(seed);
        }
        return { ...cycle, element };
      }),
    },
  };
  const formula = api.deligneLusztigExpression(catalog.group, [1, 3], parameter);
  // The eight U2xU2 lifts project in pairs; one regular block has Green value 1,
  // the identity block q+1. Negation exchanges their unequal decorations.
  expect(formula.terms).toHaveLength(4);
  expect(new Set(formula.terms.map((term) => formalArgumentsKey(term.theta.argument))).size).toBe(
    4,
  );
  expect(formula.terms.map((term) => term.coefficient.toJSON())).toEqual(
    Array.from({ length: 4 }, () => api.q.add(1).mul(2).toJSON()),
  );
  const mark = { fieldSize: 3, eigenvalues: { a: new api.Rational(1, 8) } };
  expect(formula.specialize(mark).terms).toHaveLength(4);
  expect(formula.specialize(mark).value.equals(32)).toBe(true);
  expect(catalog.classInfo({ ...profile, scalarOrder: 2 }).classExists(3)).toBe(false);
  expect(() =>
    api
      .deligneLusztigExpression(catalog.group, [1, 3], {
        ...parameter,
        profile: { ...parameter.profile, scalarOrder: 2 },
      })
      .specialize(mark),
  ).toThrow();
  const symmetricInfo = catalog.classInfo({
    ...profile,
    primary: profile.primary.map((p) => ({ ...p, partition: [2] })),
    scalarOrder: 2,
  });
  const symmetric = api.deligneLusztigExpression(catalog.group, [1, 3], {
    ...symmetricInfo.parameter,
    lift: {
      ...symmetricInfo.parameter.lift,
      multiplier: parameter.lift.multiplier,
      cycles: symmetricInfo.parameter.lift.cycles.map((cycle, i) => ({
        ...cycle,
        element: parameter.lift.cycles[i].element,
      })),
    },
  });
  expect(symmetric.terms).toHaveLength(4);
  expect(symmetric.terms.every((term) => term.coefficient.equals(2))).toBe(true);
  expect(symmetric.specialize(mark).value.equals(8)).toBe(true);
  expect(symmetric.specialize(mark).rationalKey).not.toBe(formula.specialize(mark).rationalKey);
});

it('preserves rational Sp labels when equal Jordan partitions break the scalar symmetry', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const profile = {
    primary: [],
    selfDual: [
      { root: 'plus' as const, rank: 2, unipotentLabel: '22(11)' },
      { root: 'minus' as const, rank: 2, unipotentLabel: '22(2)' },
    ],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 1 as const,
  };
  const formula = catalog.expression([], profile);
  const expectedPoints = [
    [1, 1, -1, 1],
    [1, -1, -1, -1],
    [1, -1, 1, -1],
  ]
    .map((point) =>
      formalArgumentsKey(point.map((value) => ({ kind: 'constant', value: value as 1 | -1 }))),
    )
    .sort();
  expect(formula.terms.map((term) => formalArgumentsKey(term.theta.argument)).sort()).toEqual(
    expectedPoints,
  );
  // For type (2,2), a split symmetric form has two isotropic lines, so
  // stable flags number 2(q+1)+(q-1)=3q+1; an anisotropic form gives q+1.
  expect(
    formula.terms.every((term) =>
      term.coefficient.equals(api.q.mul(3).add(1).mul(api.q.add(1)).mul(2)),
    ),
  ).toBe(true);
  const mark = { fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } };
  expect(formula.specialize(mark).value.equals(240)).toBe(true);
  expect(formula.classInfo.rationalScalarAction.selfDualFixed).toBe(false);
  expect(catalog.classInfo({ ...profile, scalarOrder: 2 }).classExists(3)).toBe(false);
  const stable = catalog.expression([], {
    ...profile,
    selfDual: profile.selfDual.map((block) => ({ ...block, unipotentLabel: '22(2)' })),
    scalarOrder: 2,
  });
  expect(stable.terms).toHaveLength(3);
  expect(stable.terms.every((term) => term.coefficient.equals(api.q.add(1).pow(2).mul(2)))).toBe(
    true,
  );
  expect(stable.specialize(mark).value.equals(96)).toBe(true);
  expect(stable.specialize(mark).rationalKey).not.toBe(formula.specialize(mark).rationalKey);
});

it('retains exchanged self-dual factors and separate rational return-field labels', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const formulas = ['2(11)', '2(2)'].map((unipotentLabel) =>
    catalog.expression([1], {
      primary: [],
      selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel }],
      multiplierSquareClass: 'nonsquare',
      scalarOrder: 2,
    }),
  );
  const mark = {
    fieldSize: 3,
    eigenvalues: { mu: new api.Rational(1, 2), rho: new api.Rational(1, 4) },
  };
  for (const formula of formulas) {
    expect(formula.terms).toHaveLength(1);
    expect(formula.terms[0].theta.argument).toEqual([
      { kind: 'constant', value: 1 },
      { kind: 'constant', value: -1 },
    ]);
    expect(formula.terms[0].coefficient.toJSON()).toEqual({ valuation: 0, coefficients: ['2'] });
    expect(formula.specialize(mark).value.equals(2)).toBe(true);
    expect(formula.classInfo.lift.selfDualClasses[0].returnDegree).toBe(2);
  }
  expect(formulas[0].specialize(mark).rationalKey).not.toBe(
    formulas[1].specialize(mark).rationalKey,
  );
});

it('validates decorated marks on an existing class that the torus misses', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const formula = catalog.expression([0], {
    primary: [{ degree: 1, sign: 1, partition: [2] }],
    selfDual: [],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  expect(formula.terms).toEqual([]);
  expect(formula.classExists(7)).toBe(true);
  expect(
    formula
      .specialize({ fieldSize: 7, eigenvalues: { mu: 0, x1: new api.Rational(1, 6) } })
      .value.equals(0),
  ).toBe(true);
  expect(() => formula.specialize({ fieldSize: 7, eigenvalues: { mu: 0, x1: 0 } })).toThrow();
});

it('preserves the two joint rational labels under a single common similitude quotient', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const formulas = ['2(11)', '2(2)'].map((label) =>
    catalog.expression([], {
      primary: [],
      selfDual: [
        { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
        { root: 'minus', rank: 1, unipotentLabel: label },
      ],
      multiplierSquareClass: 'square',
      scalarOrder: 2,
    }),
  );
  const mark = { fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } };
  for (const formula of formulas) {
    expect(formula.terms).toHaveLength(1);
    expect(formula.terms[0].coefficient.equals(2)).toBe(true);
    expect(formula.classInfo.lift.selfDualUnipotentOrbit?.representatives).toHaveLength(2);
    expect(formula.specialize(mark).value.equals(2)).toBe(true);
  }
  expect(formulas[0].specialize(mark).rationalKey).not.toBe(
    formulas[1].specialize(mark).rationalKey,
  );
});

it('keeps characteristic-two mixed Green coefficients and its single scalar stratum', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), {
    scope: 'all',
    characteristic: 2,
  });
  const formula = catalog.expression([1], {
    primary: [{ degree: 1, sign: 1, partition: [1, 1] }],
    selfDual: [],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  expect(formula.terms).toHaveLength(2);
  expect(formula.terms.every((term) => term.coefficient.equals(api.q.mul(-1).add(1)))).toBe(true);
  expect(
    formula
      .specialize({ fieldSize: 4, eigenvalues: { mu: 0, x1: new api.Rational(1, 3) } })
      .value.equals(-6),
  ).toBe(true);
  expect(() =>
    formula.specialize({ fieldSize: 3, eigenvalues: { mu: 0, x1: new api.Rational(1, 2) } }),
  ).toThrow();
});

it('checks mixed scalar covariance and rejects inconsistent decoration metadata', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const formula = catalog.expression([], {
    primary: [],
    selfDual: [
      { root: 'plus', rank: 2, unipotentLabel: '22(11)' },
      { root: 'minus', rank: 2, unipotentLabel: '22(2)' },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const original = formula.specialize({ fieldSize: 5, eigenvalues: { mu: 0, rho: 0 } });
  const rescaled = formula.specialize({
    fieldSize: 5,
    eigenvalues: { mu: new api.Rational(1, 2), rho: new api.Rational(1, 4) },
  });
  expect(rescaled.value.equals(original.value)).toBe(true);
  expect(rescaled.rationalKey).toBe(original.rationalKey);
  const changed = {
    ...formula.parameter,
    lift: {
      ...formula.parameter.lift,
      selfDualBlocks: (formula.parameter.lift.selfDualBlocks ?? []).map((block) => ({
        ...block,
        unipotentClass: { label: '4(11)', characteristic: 0 as const },
      })),
    },
  };
  expect(() => api.deligneLusztigExpression(catalog.group, [], changed)).toThrow(
    /partitions|labels/,
  );
});

it('uses the extension-field Green polynomial for a repeated degree-two primary', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const formula = catalog.expression([1, 2, 3], {
    primary: [{ degree: 2, sign: 1, partition: [1, 1] }],
    selfDual: [],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  expect(formula.terms).toHaveLength(4);
  expect(formula.terms.map((term) => term.coefficient.toJSON())).toEqual(
    Array.from({ length: 4 }, () => ({ valuation: 0, coefficients: ['1', '0', '-1'] })),
  );
  expect(formula.parameter.lift.cycles[0].element.field.degree).toBe(2);
  expect(JSON.stringify(formula.terms).includes('frobenius')).toBe(true);
});

it('replays exact mixed coefficient and scalar-descent controls at the installed boundary', () => {
  verifyProjectiveSymplecticMixedExpressions(api);
});

it('rejects known primary collisions instead of silently changing the selected profile', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const info = catalog.classInfo({
    primary: [
      { degree: 1, sign: 1, partition: [2] },
      { degree: 1, sign: 1, partition: [2] },
    ],
    selfDual: [],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const parameter = {
    ...info.parameter,
    lift: {
      ...info.parameter.lift,
      cycles: info.parameter.lift.cycles.map((cycle) => ({
        ...cycle,
        element: info.parameter.lift.cycles[0].element,
      })),
    },
  };
  expect(() => api.deligneLusztigExpression(catalog.group, [], parameter)).toThrow(
    /profile|distinct/,
  );
});

it('gives the same regular class identity in the default and all-Jordan scopes', () => {
  const group = api.rootdatum('psp', 4);
  const regular = api.projectiveSymplecticClassTypes(group).expression([1], {
    primary: [{ degree: 2, sign: 1 }],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const mixed = api.projectiveSymplecticClassTypes(group, { scope: 'all' }).expression([1], {
    primary: [{ degree: 2, sign: 1, partition: [1] }],
    selfDual: [],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const mark = { fieldSize: 5, eigenvalues: { mu: 0, x1: new api.Rational(1, 24) } };
  expect(mixed.terms).toEqual(regular.terms);
  expect(mixed.specialize(mark).rationalKey).toBe(regular.specialize(mark).rationalKey);
});

it('checks all six characteristic-two self-dual labels against independent S6 flag counts', () => {
  verifyEvenProjectiveSymplecticMixedExpressions(api);
});
