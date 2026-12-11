import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { fixedNormCases } from './fixtures/deligne-lusztig-fixed-norm.ts';
import {
  fixedNormParameter,
  verifyFixedNormCase,
  verifyFixedNormSpecialization,
  verifyFixedNormQ3,
} from './fixtures/verify-deligne-lusztig-fixed-norm.ts';

for (const c of fixedNormCases) {
  it(`formal fixed/norm pair: ${c.name}`, () => {
    verifyFixedNormCase(api, c);
  });
  for (const q of [2, 3, 4, 5, 7]) {
    it(`specializes the fixed/norm formula after construction: ${c.name} q=${q}`, () => {
      expect(verifyFixedNormSpecialization(api, c, q)).toBeGreaterThanOrEqual(4);
    });
  }
}

type F9Element = readonly [number, number];

/** Independent arithmetic in F3[i]/(i^2+1), pinning the generator g=1+i. */
function multiplyF9(x: F9Element, y: F9Element): F9Element {
  const mod = (value: number): number => ((value % 3) + 3) % 3;
  return [mod(x[0] * y[0] - x[1] * y[1]), mod(x[0] * y[1] + x[1] * y[0])];
}

it('pins g=1+i, z=g^2 and the exact four-term field-nine character sum independently', () => {
  const g: F9Element = [1, 1];
  const powers: F9Element[] = [[1, 0]];
  for (let exponent = 1; exponent <= 8; exponent++) {
    powers.push(multiplyF9(powers[exponent - 1], g));
  }
  expect(new Set(powers.slice(0, 8).map((value) => value.join(','))).size).toBe(8);
  expect(powers[2]).toEqual([0, 2]);
  expect(powers[4]).toEqual([2, 0]);
  expect(powers[8]).toEqual([1, 0]);
  const points = [
    [2, 0],
    [6, 0],
    [0, 2],
    [0, 6],
  ];
  const exponents = points.map(([x, y]) => (((-x + 2 * y) % 8) + 8) % 8);
  expect(exponents).toEqual([6, 2, 4, 4]);
  const theta = exponents.map((exponent) => api.CyclotomicNumber.rootOfUnity(8, exponent));
  expect(theta.reduce((sum, value) => sum.add(value), api.CyclotomicNumber.of(0)).toBigInt()).toBe(
    -2n,
  );
});

for (const form of ['sp', 'csp'] as const) {
  it(`evaluates the q=3 (z,1) class with chi exponents (-1,2): ${form}`, () => {
    const c = fixedNormCases.find((item) => item.form === form && item.torus === 'double-negative');
    if (c === undefined) {
      throw new Error('Missing fixed-norm fixture');
    }
    const parameter = fixedNormParameter(api, c);
    const character = [-1, 2];
    if (form === 'csp') {
      character.push(0);
    }
    for (const unipotent of ['identity', 'regular'] as const) {
      const expression = api.deligneLusztigExpression(api.rootdatum(form, 4), c.word, {
        ...parameter,
        unipotent,
      });
      const result = expression.specialize({
        fieldSize: 3,
        eigenvalues: { a: new api.Rational(1, 4), b: 0, mu: 0 },
        character,
      });
      expect(result.terms).toHaveLength(4);
      let coefficient = 1n;
      let value = -2n;
      if (unipotent === 'identity') {
        coefficient = -2n;
        value = 4n;
      }
      expect(result.terms.every((term) => term.coefficient === coefficient)).toBe(true);
      const expected = [6, 2, 4, 4].map((exponent) =>
        JSON.stringify(api.CyclotomicNumber.rootOfUnity(8, exponent).toCanonical(8)),
      );
      expect(result.terms.map((term) => JSON.stringify(term.theta.toCanonical(8))).sort()).toEqual(
        expected.sort(),
      );
      expect(result.value.toBigInt()).toBe(value);
    }
  });
}

it('keeps the existing repeated norm-pair positive-cycle control', () => {
  const one = api.symbolicConstant(1);
  const expression = api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: api.symbolicElement('a', { fieldDegree: 2, norm: one }),
  });
  expect(expression.terms.map((term) => term.coefficient.toString())).toEqual(['q + 1', 'q + 1']);
});

it('constructs the complete fixed/norm formulas without choosing a finite field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  try {
    for (const c of fixedNormCases) {
      verifyFixedNormCase(api, c);
    }
  } finally {
    spy.mockRestore();
  }
});

it('validates the class before evaluating theta, even when its torus intersection is empty', () => {
  const expressions = fixedNormCases
    .filter((c) => c.unipotent === 'identity')
    .map((c) => verifyFixedNormCase(api, c));
  const spy = vi.spyOn(api.CyclotomicNumber, 'rootOfUnity').mockImplementation(() => {
    throw new Error('Theta was evaluated before the class conditions');
  });
  try {
    for (const expression of expressions) {
      expect(() =>
        expression.specialize({ fieldSize: 3, eigenvalues: { a: 0, b: 0, mu: 0 } }),
      ).toThrow(/regularity/);
    }
    for (const expression of expressions.filter((value) => value.group.rank === 3)) {
      for (const b of [0, new api.Rational(1, 2)]) {
        expect(() =>
          expression.specialize({
            fieldSize: 3,
            eigenvalues: { a: new api.Rational(1, 8), b, mu: new api.Rational(1, 2) },
          }),
        ).toThrow(/equality/);
      }
    }
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('requires the prescribed norm, a base-field fixed element, and a valid unipotent selector', () => {
  const c = fixedNormCases[0];
  const parameter = fixedNormParameter(api, c);
  const G = api.rootdatum(c.form, 4);
  expect(() =>
    api.deligneLusztigExpression(G, c.word, {
      ...parameter,
      element: api.symbolicElement('a', { fieldDegree: 2 }),
    }),
  ).toThrow(/norm/);
  expect(() =>
    api.deligneLusztigExpression(G, c.word, {
      ...parameter,
      fixed: api.symbolicElement('b', { fieldDegree: 2 }),
    }),
  ).toThrow(/base.field|F_q/);
  for (const extra of [
    { unipotent: 'other' },
    { unipotentClass: { label: '2', characteristic: 0 } },
  ]) {
    expect((): void => {
      const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
        G,
        c.word,
        { ...parameter, ...extra },
      ]);
      if (result !== undefined) {
        throw new Error('An invalid unipotent selector was accepted');
      }
    }).toThrow(/identity or regular/);
  }
});

for (const form of ['sp', 'csp'] as const) {
  it(`retains every regular rational label in the existing exact mixed evaluator: ${form}`, () => {
    let count = 3;
    if (form === 'csp') {
      count = 2;
    }
    expect(verifyFixedNormQ3(api, form)).toBe(count);
  });

  it(`distinguishes four-term cancellation from an empty torus intersection: ${form}`, () => {
    const c = fixedNormCases.find((item) => item.form === form && item.torus === 'double-negative');
    if (c === undefined) {
      throw new Error('Missing double-negative case');
    }
    const parameter = fixedNormParameter(api, c);
    const formula = api.deligneLusztigExpression(api.rootdatum(form, 4), c.word, parameter);
    let character = [1, 1];
    if (form === 'csp') {
      character = [...character, 0];
    }
    const eigenvalues = { a: new api.Rational(1, 4), b: 0, mu: 0 };
    const cancelled = formula.specialize({ fieldSize: 3, eigenvalues, character });
    expect(cancelled.terms).toHaveLength(4);
    expect(cancelled.value.toBigInt()).toBe(0n);
    const empty = api.deligneLusztigExpression(api.rootdatum(form, 4), [0, 1, 0], parameter);
    expect(empty.conditions).toEqual(formula.conditions);
    expect(empty.terms).toHaveLength(0);
    expect(empty.specialize({ fieldSize: 3, eigenvalues }).value.toBigInt()).toBe(0n);
    expect(() =>
      empty.specialize({
        fieldSize: 3,
        eigenvalues: { ...eigenvalues, a: new api.Rational(1, 8) },
      }),
    ).toThrow(/norm/);
  });

  it(`accepts either constant fixed eigenvalue and snapshots its public input: ${form}`, () => {
    const c = fixedNormCases.find((item) => item.form === form && item.torus === 'double-negative');
    if (c === undefined) {
      throw new Error('Missing double-negative case');
    }
    const parameter = fixedNormParameter(api, c);
    for (const sign of [1, -1] as const) {
      const fixed = { ...api.symbolicConstant(sign), field: { degree: 1 } };
      const expression = api.deligneLusztigExpression(api.rootdatum(form, 4), c.word, {
        ...parameter,
        fixed,
      });
      fixed.field.degree = 2;
      expect(expression.parameter.stratum).toBe('fixed-norm');
      if (expression.parameter.stratum !== 'fixed-norm') {
        throw new Error('Missing fixed-norm output');
      }
      expect(expression.parameter.fixed.field.degree).toBe(1);
      expect(Object.isFrozen(expression.parameter.fixed.field)).toBe(true);
      let character = [-1, 2];
      if (form === 'csp') {
        character = [...character, 0];
      }
      const result = expression.specialize({
        fieldSize: 3,
        eigenvalues: { a: new api.Rational(1, 4), mu: 0 },
        character,
      });
      expect(result.terms).toHaveLength(4);
      expect(result.value.toBigInt()).toBe(4n * BigInt(sign));
    }
  });
}
