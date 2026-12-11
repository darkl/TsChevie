import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { symplecticSymbolicParameter } from './fixtures/verify-deligne-lusztig-symplectic.ts';
import {
  verifySymplecticSymbolicCase,
  verifySymplecticSpecializations,
} from './fixtures/verify-deligne-lusztig-symplectic.ts';
import { symplecticSymbolicCases } from './fixtures/deligne-lusztig-symplectic.ts';
import { quadraticStratumCases } from './fixtures/deligne-lusztig-quadratic-strata.ts';
import { quadraticStratumParameter } from './fixtures/verify-deligne-lusztig-quadratic-strata.ts';
import {
  scalarSymbolicCases,
  scalarSymbolicParameter,
} from './fixtures/verify-deligne-lusztig-scalar.ts';
import { quarticSymbolicCases } from './fixtures/deligne-lusztig-quartic.ts';
import { quarticSymbolicParameter } from './fixtures/verify-deligne-lusztig-quartic.ts';
import { quarticStratumCases } from './fixtures/deligne-lusztig-quartic-strata.ts';
import { quarticStratumParameter } from './fixtures/verify-deligne-lusztig-quartic-strata.ts';
import { doubleNegativeCases } from './fixtures/deligne-lusztig-double-negative.ts';
import { doubleNegativeParameter } from './fixtures/verify-deligne-lusztig-double-negative.ts';
import { fixedNormCases } from './fixtures/deligne-lusztig-fixed-norm.ts';
import { fixedNormParameter } from './fixtures/verify-deligne-lusztig-fixed-norm.ts';
import { splitPairCases } from './fixtures/deligne-lusztig-split-pairs.ts';
import { splitPairParameter } from './fixtures/verify-deligne-lusztig-split-pairs.ts';
import { selfDualCases } from './fixtures/deligne-lusztig-self-dual.ts';
import { selfDualParameter } from './fixtures/verify-deligne-lusztig-self-dual.ts';

for (const c of symplecticSymbolicCases) {
  it(`exact formal symplectic expression: ${c.name}`, () => {
    verifySymplecticSymbolicCase(api, c);
  });
}

it('retains a genuinely variable quadratic field element without inventing a norm constraint', () => {
  const a = api.symbolicElement('a', { fieldDegree: 2 });
  expect(a.field).toEqual({ degree: 2 });
  expect(a.constraints).toEqual([]);
  expect(api.symbolicFrobenius(a).expression).toEqual({
    kind: 'frobenius',
    value: a.expression,
    power: 1,
  });
});

for (const c of symplecticSymbolicCases) {
  let fields = [3, 5];
  if (c.norm) {
    fields = [2, 3, 5];
  }
  if (c.stratum === 'regular-split') {
    fields = [7, 11];
  }
  for (const q of fields) {
    it(`specializes symbolic terms after formal checks: ${c.name} q=${q}`, () => {
      expect(verifySymplecticSpecializations(api, c, q)).toBeGreaterThanOrEqual(5);
    });
  }
}

it('retains norm-one and symbolic-multiplier constraints on shared plain records', () => {
  for (const mu of [api.symbolicConstant(1), api.symbolicElement('mu', { fieldDegree: 1 })]) {
    const a = api.symbolicElement('a', { fieldDegree: 2, norm: mu });
    const prototype: unknown = Object.getPrototypeOf(a);
    expect(prototype === Object.prototype).toBe(true);
    expect(api.symbolicFrobenius(api.symbolicFrobenius(a)).expression).toEqual(a.expression);
    expect(api.symbolicFrobenius(a, -1).expression).toEqual(api.symbolicFrobenius(a).expression);
    expect(api.symbolicFrobenius(a).constraints).toEqual(a.constraints);
    expect(a.field).toEqual({ degree: 2 });
  }
});

it('records the mixed GSp torus equation xy=N(z) without making three independent factors', () => {
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 4), [0], {
    kind: 'symplectic',
    stratum: 'mixed-involution',
  });
  expect(expression.coordinates.map((element) => element.field.degree)).toEqual([1, 1, 2]);
  expect(expression.coordinates[2].constraints).toEqual([
    {
      kind: 'norm',
      value: { kind: 'eigenvalue', name: 'z', degree: 2 },
      fromDegree: 2,
      toDegree: 1,
      equals: {
        kind: 'product',
        factors: [
          { kind: 'eigenvalue', name: 'x', degree: 1 },
          { kind: 'eigenvalue', name: 'y', degree: 1 },
        ],
      },
    },
  ]);
  expect(expression.terms.map((term) => term.theta.argument)).toEqual([
    [
      { kind: 'constant', value: 1 },
      { kind: 'constant', value: 1 },
      { kind: 'constant', value: -1 },
    ],
    [
      { kind: 'constant', value: -1 },
      { kind: 'constant', value: -1 },
      { kind: 'constant', value: 1 },
    ],
  ]);
});

it('keeps a failed norm assignment separate from regularity and characteristic conditions', () => {
  const G = api.rootdatum('sp', 4);
  const mu = api.symbolicConstant(1);
  const a = api.symbolicElement('a', { fieldDegree: 2, norm: mu });
  const norm = api.deligneLusztigExpression(G, [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: a,
  });
  expect(() =>
    norm.specialize({ fieldSize: 3, eigenvalues: { a: new api.Rational(1, 8) } }),
  ).toThrow(/norm/);
  expect(() => norm.specialize({ fieldSize: 3, eigenvalues: { a: 0 } })).toThrow(/regularity/);
  const regular = api.deligneLusztigExpression(G, [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: api.symbolicElement('a', { fieldDegree: 2 }),
  });
  expect(() =>
    regular.specialize({ fieldSize: 3, eigenvalues: { a: new api.Rational(1, 4) } }),
  ).toThrow(/regularity/);
  expect(() =>
    regular.specialize({ fieldSize: 3, eigenvalues: { a: new api.Rational(1, 5) } }),
  ).toThrow(/declared field/);
  const mixed = api.deligneLusztigExpression(G, [0], {
    kind: 'symplectic',
    stratum: 'mixed-involution',
  });
  expect(() => mixed.specialize({ fieldSize: 2, eigenvalues: {} })).toThrow(/characteristic/);
});

it('certifies empty intersections and rejects unsupported nonzero Green combinations', () => {
  const G = api.rootdatum('sp', 4);
  const a = api.symbolicElement('a', { fieldDegree: 2 });
  const empty = api.deligneLusztigExpression(G, [0, 1], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: a,
  });
  expect(empty.terms).toEqual([]);
  expect(empty.conditions).toHaveLength(3);
  expect(
    empty.specialize({ fieldSize: 3, eigenvalues: { a: new api.Rational(1, 8) } }).value.toBigInt(),
  ).toBe(0n);
  expect(() =>
    api.deligneLusztigExpression(G, [0, 1], {
      kind: 'symplectic',
      stratum: 'quadratic',
      relation: 'scalar',
      element: api.symbolicElement('a', { fieldDegree: 1 }),
    }),
  ).toThrow(/verified quartic stratum/);
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('psp', 4), [0], {
      kind: 'symplectic',
      stratum: 'mixed-involution',
    }),
  ).toThrow(/certified/);
  expect(() =>
    api.deligneLusztigExpression(G, [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      element: a,
      unipotent: 'regular',
    }),
  ).toThrow(/prescribed norm/);
  expect(() => api.symbolicElement('a', { fieldDegree: 3, norm: api.symbolicConstant(1) })).toThrow(
    /quadratic/,
  );
  expect(() =>
    api.deligneLusztigExpression(G, [], { kind: 'symplectic', stratum: 'mixed-involution' }, 1),
  ).toThrow(/maximumTerms/);
});

it('constructs every formal branch without choosing a finite field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  try {
    for (const c of symplecticSymbolicCases) {
      verifySymplecticSymbolicCase(api, c);
    }
  } finally {
    spy.mockRestore();
  }
});

for (const form of ['sp', 'csp'] as const) {
  it(`transports the paired-root frame and full lattice for ${form}`, () => {
    const base = api.rootdatum(form, 4);
    let change = [
      [1, 2],
      [0, 1],
    ];
    if (form === 'csp') {
      change = [
        [1, 2, 0],
        [0, 1, 1],
        [0, 0, 1],
      ];
    }
    const order = [1, 0];
    const G = new api.RootDatum(
      multiply(
        order.map((i) => base.simpleroots[i]),
        change,
      ),
      multiply(
        order.map((i) => base.simplecoroots[i]),
        transpose(integerInverse(change)),
      ),
    );
    const coset = api.spets(G);
    const cases = [
      ...symplecticSymbolicCases
        .filter((item) => item.form === form)
        .map((c) => ({ word: c.word, parameter: symplecticSymbolicParameter(api, c) })),
      ...quadraticStratumCases
        .filter((item) => item.form === form)
        .map((c) => ({ word: [0, 1, 0], parameter: quadraticStratumParameter(api, c) })),
      ...scalarSymbolicCases()
        .filter((c) => c.form === form)
        .map((c) => ({ word: [0, 1, 0], parameter: scalarSymbolicParameter(api, form, c) })),
      { word: [0, 1, 0], parameter: scalarSymbolicParameter(api, form) },
      ...quarticSymbolicCases
        .filter((c) => c.form === form)
        .map((c) => ({ word: c.word, parameter: quarticSymbolicParameter(api, c) })),
      ...quarticStratumCases
        .filter((c) => c.form === form)
        .flatMap((c) => {
          const entries = [{ word: c.word, parameter: quarticStratumParameter(api, c) }];
          if (c.relation === 'scalar') {
            for (const selected of scalarSymbolicCases('quartic').filter(
              (item) => item.form === form,
            )) {
              entries.push({ word: c.word, parameter: quarticStratumParameter(api, c, selected) });
            }
          }
          return entries;
        }),
      ...doubleNegativeCases
        .filter((c) => c.form === form)
        .map((c) => ({ word: c.word, parameter: doubleNegativeParameter(api, c) })),
      ...fixedNormCases
        .filter((c) => c.form === form)
        .map((c) => ({ word: c.word, parameter: fixedNormParameter(api, c) })),
      ...splitPairCases
        .filter((c) => c.form === form)
        .map((c) => ({ word: c.word, parameter: splitPairParameter(api, c) })),
      ...selfDualCases
        .filter((c) => c.form === form)
        .map((c) => ({ word: c.word, parameter: selfDualParameter(api, c) })),
    ];
    for (const c of cases) {
      const parameter = c.parameter;
      const original = api.deligneLusztigExpression(base, c.word, parameter);
      const transported = api.deligneLusztigExpression(
        coset,
        c.word.map((i) => order.indexOf(i)),
        parameter,
      );
      const terms = (expression: api.ConstrainedDeligneLusztigExpression) =>
        expression.terms
          .map((term) =>
            JSON.stringify({
              coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
              argument: term.theta.argument,
            }),
          )
          .sort();
      expect(terms(transported)).toEqual(terms(original));
      expect(transported.conditions).toEqual(original.conditions);
      expect(transported.group).toBe(G);
      expect(transported.coset).toBe(coset);
      expect(transported.torus.parent).toBe(coset);
      expect(transported.torus.F).toEqual(
        multiply(multiply(integerInverse(change), original.torus.F), change),
      );
      if (original.connectedCentralizer !== undefined) {
        const centralizer = transported.connectedCentralizer;
        expect(centralizer).toBeDefined();
        if (centralizer === undefined) {
          throw new Error('The transported connected centralizer disappeared');
        }
        expect(centralizer.parent).toBe(coset);
        expect(centralizer.F).toEqual(
          multiply(multiply(integerInverse(change), original.connectedCentralizer.F), change),
        );
        expect(centralizer.W.simpleroots).toEqual(
          multiply(original.connectedCentralizer.W.simpleroots, change),
        );
        expect(transported.centralizerUnipotentClass).toEqual(original.centralizerUnipotentClass);
      }
    }
  });
}

it('keeps the regular quadratic branch unrealizable over F2 while the norm branch exists', () => {
  const G = api.rootdatum('sp', 4);
  const regular = api.deligneLusztigExpression(G, [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: api.symbolicElement('a', { fieldDegree: 2 }),
  });
  const phase = new api.Rational(1, 3);
  expect(() => regular.specialize({ fieldSize: 2, eigenvalues: { a: phase } })).toThrow(
    /regularity/,
  );
  const norm = api.deligneLusztigExpression(G, [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: api.symbolicElement('a', { fieldDegree: 2, norm: api.symbolicConstant(1) }),
  });
  expect(norm.specialize({ fieldSize: 2, eigenvalues: { a: phase } }).value.toBigInt()).toBe(6n);
});

it('recognizes shared symbolic records independently of object-property insertion order', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const value = api.symbolicElement('a', { fieldDegree: 2, norm: mu });
  const rawExpression = { degree: 2, name: 'a', kind: 'eigenvalue' as const };
  const a: api.SymbolicElement = {
    ...value,
    expression: rawExpression,
    constraints: [
      {
        equals: { degree: 1, name: 'mu', kind: 'eigenvalue' },
        toDegree: 1,
        fromDegree: 2,
        value: { degree: 2, name: 'a', kind: 'eigenvalue' },
        kind: 'norm',
      },
    ],
  };
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: a,
    multiplier: mu,
  });
  expect(
    expression.terms.map((term) =>
      api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
    ),
  ).toEqual([
    [
      [0, ['1']],
      [2, ['1']],
    ],
    [
      [0, ['1']],
      [2, ['1']],
    ],
  ]);
  expect(api.symbolicFrobenius(a).expression).toEqual(api.symbolicFrobenius(value).expression);
  rawExpression.name = 'changed';
  expect(expression.elements[0].expression).toEqual(value.expression);
  expect(Object.isFrozen(expression.elements[0].expression)).toBe(true);
  expect(
    expression
      .specialize({
        fieldSize: 3,
        eigenvalues: { a: new api.Rational(1, 8), mu: new api.Rational(1, 2) },
      })
      .value.toBigInt(),
  ).toBe(8n);
});

it('accepts a variable z with a symbolic Greek multiplier through the exported API', () => {
  const mu = api.symbolicElement('μ', { fieldDegree: 1 });
  const z = api.symbolicElement('z', { fieldDegree: 2, norm: mu });
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: z,
    multiplier: mu,
  });
  const dual: api.EigenvalueExpression = {
    kind: 'product',
    factors: [mu.expression, { kind: 'power', value: z.expression, exponent: -1 }],
  };
  expect(api.symbolicFrobenius(z).expression).toEqual(dual);
  expect(expression.terms.map((term) => term.theta.argument)).toEqual([
    [z.expression, mu.expression],
    [dual, mu.expression],
  ]);
  expect(expression.conditions).toEqual([
    {
      kind: 'not-equal',
      left: { kind: 'power', value: z.expression, exponent: 2 },
      right: mu.expression,
    },
  ]);
  expect(expression.elements).toContain(z);
  expect(
    expression
      .specialize({
        fieldSize: 3,
        eigenvalues: { z: new api.Rational(1, 8), μ: new api.Rational(1, 2) },
      })
      .value.toBigInt(),
  ).toBe(8n);
});
