import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { splitPairCases } from './fixtures/deligne-lusztig-split-pairs.ts';
import {
  splitPairParameter,
  verifySplitPairCase,
  verifySplitPairSpecialization,
  verifySplitPairMixed,
} from './fixtures/verify-deligne-lusztig-split-pairs.ts';

for (const c of splitPairCases) {
  it(`complete split-pair symbolic formula: ${c.name}`, () => {
    verifySplitPairCase(api, c);
  });
  for (const q of [4, 5, 7]) {
    it(`later exact split-pair specialization: ${c.name} q=${q}`, () => {
      expect(verifySplitPairSpecialization(api, c, q)).toBeGreaterThanOrEqual(4);
    });
  }
}

it('keeps a base-field pair distinct from a quadratic pair with prescribed norm', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const a = api.symbolicElement('a', { fieldDegree: 1 });
  const b = api.symbolicElement('b', { fieldDegree: 2, norm: mu });
  const G = api.rootdatum('csp', 4);
  const parameter = {
    kind: 'symplectic' as const,
    stratum: 'regular-split-norm' as const,
    multiplier: mu,
  };
  expect(() => api.deligneLusztigExpression(G, [0], { ...parameter, eigenvalues: [b, a] })).toThrow(
    /base.field|F_q/,
  );
  expect(() =>
    api.deligneLusztigExpression(G, [0], {
      ...parameter,
      eigenvalues: [a, api.symbolicElement('b', { fieldDegree: 2 })],
    }),
  ).toThrow(/norm/);
  expect(() =>
    api.deligneLusztigExpression(G, [0], {
      ...parameter,
      eigenvalues: [a, api.symbolicElement('b', { fieldDegree: 2, norm: api.symbolicConstant(1) })],
    }),
  ).toThrow(/norm/);
  expect(() => api.deligneLusztigExpression(G, [0], { ...parameter, eigenvalues: [a, a] })).toThrow(
    /quadratic|norm/,
  );
});

it('validates class existence before theta even for genuinely empty intersections', () => {
  const spy = vi.spyOn(api.CyclotomicNumber, 'rootOfUnity').mockImplementation(() => {
    throw new Error('Theta was evaluated');
  });
  try {
    for (const c of splitPairCases.filter((item) => item.unipotent === 'identity')) {
      const expression = verifySplitPairCase(api, c);
      expect(() =>
        expression.specialize({ fieldSize: 5, eigenvalues: { a: 0, b: 0, mu: 0 } }),
      ).toThrow(/regularity/);
      if (c.stratum === 'fixed-split') {
        expect(() =>
          expression.specialize({
            fieldSize: 5,
            eigenvalues: { a: new api.Rational(1, 4), b: new api.Rational(1, 4), mu: 0 },
          }),
        ).toThrow(/equality/);
      }
    }
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('separates field declarations, norm assumptions and allowed unipotent selections', () => {
  const G = api.rootdatum('sp', 4);
  const a = api.symbolicElement('a', { fieldDegree: 1 });
  const b = api.symbolicElement('b', { fieldDegree: 1 });
  const parameter = {
    kind: 'symplectic' as const,
    stratum: 'fixed-split' as const,
    element: a,
    fixed: b,
  };
  for (const field of ['element', 'fixed'] as const) {
    expect(() =>
      api.deligneLusztigExpression(G, [], {
        ...parameter,
        [field]: api.symbolicElement('x', { fieldDegree: 2 }),
      }),
    ).toThrow(/base.field|F_q/);
  }
  for (const extra of [
    { unipotent: 'other' },
    { unipotentClass: { label: '2', characteristic: 0 } },
  ]) {
    expect((): void => {
      const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
        G,
        [],
        { ...parameter, ...extra },
      ]);
      if (result !== undefined) {
        throw new Error('An invalid fixed-plane selector was accepted');
      }
    }).toThrow(/identity or regular/);
  }
  expect((): void => {
    const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
      G,
      [0],
      {
        kind: 'symplectic',
        stratum: 'regular-split-norm',
        eigenvalues: [
          a,
          api.symbolicElement('z', { fieldDegree: 2, norm: api.symbolicConstant(1) }),
        ],
        unipotent: 'regular',
      },
    ]);
    if (result !== undefined) {
      throw new Error('A regular torus centralizer accepted nontrivial unipotence');
    }
  }).toThrow(/torus centralizer/);
});

it('constructs every split-pair formula before choosing q or a Green factorization', () => {
  const fieldSpy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  const kernelSpy = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('A Green factorization was built');
  });
  try {
    for (const c of splitPairCases) {
      verifySplitPairCase(api, c);
    }
    expect(fieldSpy).not.toHaveBeenCalled();
    expect(kernelSpy).not.toHaveBeenCalled();
  } finally {
    fieldSpy.mockRestore();
    kernelSpy.mockRestore();
  }
});

for (const form of ['sp', 'csp'] as const) {
  for (const q of [4, 5]) {
    it(`retains the rational fixed-plane labels in the exact mixed evaluator: ${form} q=${q}`, () => {
      let count = 2;
      if (form === 'sp' && q % 2 !== 0) {
        count = 3;
      }
      expect(verifySplitPairMixed(api, form, q)).toBe(count);
    });
  }
  for (const q of [4, 5]) {
    it(`retains the regular split/norm torus centralizer: ${form} q=${q}`, () => {
      expect(verifySplitPairMixed(api, form, q, 'regular-split-norm')).toBe(1);
    });
  }
  it(`accepts both constant fixed planes with the independent flag count: ${form}`, () => {
    for (const sign of [1, -1] as const) {
      const parameter = {
        kind: 'symplectic' as const,
        stratum: 'fixed-split' as const,
        element: api.symbolicElement('a', { fieldDegree: 1 }),
        fixed: api.symbolicConstant(sign),
      };
      const G = api.rootdatum(form, 4);
      const split = api.deligneLusztigExpression(G, [], parameter);
      const mixed = api.deligneLusztigExpression(G, [0], parameter);
      const specialization = { fieldSize: 5, eigenvalues: { a: new api.Rational(1, 4) } };
      expect(split.terms).toHaveLength(4);
      expect(split.specialize(specialization).value.toBigInt()).toBe(24n);
      expect(mixed.terms).toHaveLength(2);
      expect(mixed.specialize(specialization).value.toBigInt()).toBe(-8n);
      const regular = { ...parameter, unipotent: 'regular' as const };
      expect(
        api.deligneLusztigExpression(G, [], regular).specialize(specialization).value.toBigInt(),
      ).toBe(4n);
      expect(
        api.deligneLusztigExpression(G, [0], regular).specialize(specialization).value.toBigInt(),
      ).toBe(2n);
    }
  });
  it(`keeps nonempty theta cancellation distinct from an empty intersection: ${form}`, () => {
    const a = api.symbolicElement('a', { fieldDegree: 1 });
    const parameter = {
      kind: 'symplectic' as const,
      stratum: 'fixed-split' as const,
      element: a,
      fixed: api.symbolicConstant(1),
    };
    const G = api.rootdatum(form, 4);
    const formula = api.deligneLusztigExpression(G, [0], parameter);
    const character = [1, 0];
    if (form === 'csp') {
      character.push(0);
    }
    const result = formula.specialize({
      fieldSize: 5,
      eigenvalues: { a: new api.Rational(1, 4) },
      character,
    });
    expect(result.terms).toHaveLength(2);
    expect(result.value.toBigInt()).toBe(0n);
    const empty = api.deligneLusztigExpression(G, [0, 1, 0, 1], parameter);
    expect(empty.conditions).toEqual(formula.conditions);
    expect(empty.terms).toHaveLength(0);
    expect(
      empty
        .specialize({ fieldSize: 5, eigenvalues: { a: new api.Rational(1, 4) } })
        .value.toBigInt(),
    ).toBe(0n);
  });
}

it('snapshots fixed/split inputs and defaults to identity without imposing a norm on the split pair', () => {
  const a = { ...api.symbolicElement('a', { fieldDegree: 1 }), field: { degree: 1 } };
  const b = { ...api.symbolicElement('b', { fieldDegree: 1 }), field: { degree: 1 } };
  const formula = api.deligneLusztigExpression(api.rootdatum('sp', 4), [], {
    kind: 'symplectic',
    stratum: 'fixed-split',
    element: a,
    fixed: b,
  });
  a.field.degree = 2;
  b.field.degree = 2;
  expect(formula.elements.map((value) => value.field.degree)).toEqual([1, 1, 1]);
  expect(formula.elements[0].constraints).toEqual([]);
  expect(formula.terms.map((term) => term.coefficient.toString())).toEqual(
    Array<string>(4).fill('q + 1'),
  );
  expect(Object.isFrozen(formula.parameter)).toBe(true);
});

it('keeps small-field class existence separate from the formal mixed-torus expression', () => {
  const a = api.symbolicElement('a', { fieldDegree: 1 });
  const one = api.symbolicConstant(1);
  const parameter = {
    kind: 'symplectic' as const,
    stratum: 'regular-split-norm' as const,
    eigenvalues: [a, api.symbolicElement('b', { fieldDegree: 2, norm: one })] as const,
  };
  for (const word of [[], [0]]) {
    const formula = api.deligneLusztigExpression(api.rootdatum('sp', 4), word, parameter);
    for (const phase of [0, new api.Rational(1, 2)]) {
      expect(() =>
        formula.specialize({ fieldSize: 3, eigenvalues: { a: phase, b: new api.Rational(1, 4) } }),
      ).toThrow(/regularity/);
    }
  }
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const regular = api.deligneLusztigExpression(api.rootdatum('csp', 4), [0], {
    ...parameter,
    multiplier: mu,
    eigenvalues: [a, api.symbolicElement('b', { fieldDegree: 2, norm: mu })],
  });
  expect(regular.terms).toHaveLength(4);
  expect(
    regular
      .specialize({
        fieldSize: 3,
        eigenvalues: { a: 0, b: new api.Rational(1, 8), mu: new api.Rational(1, 2) },
      })
      .value.toBigInt(),
  ).toBe(4n);
  const fixed = api.deligneLusztigExpression(api.rootdatum('csp', 4), [], {
    kind: 'symplectic',
    stratum: 'fixed-split',
    element: a,
    fixed: api.symbolicElement('b', { fieldDegree: 1 }),
    multiplier: mu,
  });
  for (const b of [0, new api.Rational(1, 2)]) {
    expect(() =>
      fixed.specialize({ fieldSize: 3, eigenvalues: { a: 0, b, mu: new api.Rational(1, 2) } }),
    ).toThrow(/equality/);
  }
});
