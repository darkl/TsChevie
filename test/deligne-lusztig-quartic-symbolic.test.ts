import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { quarticSymbolicCases } from './fixtures/deligne-lusztig-quartic.ts';
import {
  verifyQuarticSymbolicCase,
  verifyQuarticSpecialization,
  quarticSymbolicParameter,
} from './fixtures/verify-deligne-lusztig-quartic.ts';

for (const c of quarticSymbolicCases) {
  for (const raw of [false, true]) {
    it(`regular quartic exact formula: ${c.form} word=${c.word} raw=${raw}`, () => {
      verifyQuarticSymbolicCase(api, c, raw);
    });
  }
  for (const q of [2, 3, 4, 5]) {
    it(`specializes regular quartic terms after formal checks: ${c.form} word=${c.word} q=${q}`, () => {
      expect(verifyQuarticSpecialization(api, c, q)).toBeGreaterThanOrEqual(3);
    });
  }
}

it('retains the intermediate norm target even when the prescribed value belongs to the base field', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const options = { fieldDegree: 4, norm: mu, normToDegree: 2 };
  const a = api.symbolicElement('a', options);
  expect(a.constraints).toEqual([
    { kind: 'norm', value: a.expression, fromDegree: 4, toDegree: 2, equals: mu.expression },
  ]);
  expect(api.symbolicFrobenius(a).expression).toEqual({
    kind: 'frobenius',
    value: a.expression,
    power: 1,
  });
  const inverse: api.EigenvalueExpression = { kind: 'power', value: a.expression, exponent: -1 };
  expect(api.symbolicFrobenius(a, 2).expression).toEqual({
    kind: 'product',
    factors: [mu.expression, inverse],
  });
  expect(api.symbolicFrobenius(a, 3).expression).toEqual({
    kind: 'product',
    factors: [
      mu.expression,
      { kind: 'power', value: { kind: 'frobenius', value: a.expression, power: 1 }, exponent: -1 },
    ],
  });
  expect(api.symbolicFrobenius(a, 4).expression).toEqual(a.expression);
  expect(api.symbolicFrobenius(a, -1).expression).toEqual(api.symbolicFrobenius(a, 3).expression);
});

it('does not rewrite a free quartic element using a norm it has not been given', () => {
  const a = api.symbolicElement('a', { fieldDegree: 4 });
  expect(a.constraints).toEqual([]);
  expect(api.symbolicFrobenius(a, 2).expression).toEqual({
    kind: 'frobenius',
    value: a.expression,
    power: 2,
  });
});

it('keeps Frobenius of a genuinely quadratic norm value in the quartic arithmetic', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 2 });
  const options = { fieldDegree: 4, norm: mu, normToDegree: 2 };
  const a = api.symbolicElement('a', options);
  const expression = api.symbolicFrobenius(a, 3).expression;
  expect(expression).toEqual({
    kind: 'product',
    factors: [
      { kind: 'frobenius', value: mu.expression, power: 1 },
      { kind: 'power', value: { kind: 'frobenius', value: a.expression, power: 1 }, exponent: -1 },
    ],
  });
});

it('constructs every quartic formula without selecting a finite field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  try {
    for (const c of quarticSymbolicCases) {
      verifyQuarticSymbolicCase(api, c);
    }
  } finally {
    spy.mockRestore();
  }
});

it('rejects norm-valid Frobenius collisions before evaluating any theta term', () => {
  for (const c of quarticSymbolicCases) {
    const expression = verifyQuarticSymbolicCase(api, c);
    const collisions = [
      { q: 2, a: new api.Rational(0), mu: new api.Rational(0) },
      { q: 3, a: new api.Rational(0), mu: new api.Rational(0) },
      { q: 3, a: new api.Rational(1, 2), mu: new api.Rational(0) },
    ];
    if (c.form === 'csp') {
      collisions.push({ q: 3, a: new api.Rational(1, 4), mu: new api.Rational(1, 2) });
    }
    for (const value of collisions) {
      expect(value.a.mul(value.q ** 4 - 1).denominator).toBe(1n);
      expect(value.a.mul(value.q ** 2 + 1).sub(value.mu).denominator).toBe(1n);
      const spy = vi.spyOn(api.CyclotomicNumber, 'rootOfUnity').mockImplementation(() => {
        throw new Error('Theta was evaluated on a colliding spectrum');
      });
      try {
        expect(() =>
          expression.specialize({ fieldSize: value.q, eigenvalues: { a: value.a, mu: value.mu } }),
        ).toThrow(/regularity/);
        expect(spy).not.toHaveBeenCalled();
      } finally {
        spy.mockRestore();
      }
    }
  }
});

it('validates the exact intermediate norm and field before regular specialization', () => {
  const expression = verifyQuarticSymbolicCase(api, quarticSymbolicCases[0]);
  expect(() =>
    expression.specialize({ fieldSize: 3, eigenvalues: { a: new api.Rational(1, 80) } }),
  ).toThrow(/norm/);
  expect(() =>
    expression.specialize({ fieldSize: 3, eigenvalues: { a: new api.Rational(1, 7) } }),
  ).toThrow(/declared field/);
  const free = api.symbolicElement('a', { fieldDegree: 4 });
  const absolute: api.SymbolicElement = {
    ...free,
    constraints: [
      {
        kind: 'norm',
        value: free.expression,
        fromDegree: 4,
        toDegree: 1,
        equals: { kind: 'constant', value: 1 },
      },
    ],
  };
  expect(api.symbolicFrobenius(absolute, 2).expression).toEqual({
    kind: 'frobenius',
    value: free.expression,
    power: 2,
  });
  for (const element of [free, absolute]) {
    expect(() =>
      api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1], {
        kind: 'symplectic',
        stratum: 'quartic',
        element,
      }),
    ).toThrow(/N_\(4\/2\)/);
  }
});

it('rejects incompatible norm targets and unsupported quartic chart selections', () => {
  const unit = api.symbolicConstant(1);
  for (const target of [0, 1, 3, 1.5]) {
    expect(() =>
      api.symbolicElement('a', { fieldDegree: 4, norm: unit, normToDegree: target }),
    ).toThrow(/quadratic/);
  }
  expect(() => api.symbolicElement('a', { fieldDegree: 4, normToDegree: 2 })).toThrow(
    /requires a prescribed norm/,
  );
  expect(() =>
    api.symbolicElement('a', {
      fieldDegree: 4,
      norm: api.symbolicElement('mu', { fieldDegree: 3 }),
      normToDegree: 2,
    }),
  ).toThrow(/target field/);
  const invalidNorm: api.SymbolicElement = { ...unit, field: { degree: -1 } };
  expect(() =>
    api.symbolicElement('a', { fieldDegree: 4, norm: invalidNorm, normToDegree: 2 }),
  ).toThrow(/target field/);
  const parameter = quarticSymbolicParameter(api, quarticSymbolicCases[0]);
  const empty = api.deligneLusztigExpression(api.rootdatum('sp', 4), [], parameter);
  expect(empty.terms).toEqual([]);
  expect(empty.conditions).toHaveLength(6);
  expect(
    empty
      .specialize({ fieldSize: 3, eigenvalues: { a: new api.Rational(1, 10) } })
      .value.toBigInt(),
  ).toBe(0n);
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('sp', 4), [], { ...parameter, relation: 'scalar' }),
  ).toThrow(/verified quartic torus/);
  expect((): void => {
    const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
      api.rootdatum('sp', 4),
      [0, 1],
      { ...parameter, unipotentClass: { label: '4', characteristic: 2 } },
    ]);
    if (result !== undefined) {
      throw new Error('Nonregular quartic input was accepted');
    }
  }).toThrow(/torus centralizers/);
});
