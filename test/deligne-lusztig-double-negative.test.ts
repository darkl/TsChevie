import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import {
  doubleNegativeCases,
  type DoubleNegativeCase,
} from './fixtures/deligne-lusztig-double-negative.ts';
import {
  doubleNegativeParameter,
  verifyDoubleNegativeCase,
  verifyDoubleNegativeSpecialization,
} from './fixtures/verify-deligne-lusztig-double-negative.ts';

for (const c of doubleNegativeCases) {
  it(`formal norm-pair formula: ${c.name}`, () => {
    verifyDoubleNegativeCase(api, c);
  });
  let fields = [2, 3, 4, 5];
  if (c.stratum === 'regular') {
    fields = [4, 5, 7];
    if (c.form === 'csp') {
      fields = [3, 4, 5, 7];
    }
  }
  for (const q of fields) {
    it(`specializes after exact formal checks: ${c.name} q=${q}`, () => {
      expect(verifyDoubleNegativeSpecialization(api, c, q)).toBeGreaterThanOrEqual(3);
    });
  }
}

function regularCase(
  form: 'sp' | 'csp',
  torus: DoubleNegativeCase['torus'] = 'double-negative',
): DoubleNegativeCase {
  const c = doubleNegativeCases.find(
    (value) => value.form === form && value.stratum === 'regular' && value.torus === torus,
  );
  if (c === undefined) {
    throw new Error('Missing regular norm-pair expectation');
  }
  return c;
}

/** Enumerate the norm fiber in cyclic multiplicative phases, independently of Weyl matching. */
function normFiber(q: number, mu: api.Rational): readonly api.Rational[] {
  const values: api.Rational[] = [];
  for (let k = 0; k < q * q - 1; k++) {
    const value = new api.Rational(k, q * q - 1);
    if (value.mul(q + 1).sub(mu).denominator === 1n) {
      values.push(value);
    }
  }
  return values;
}

function regularAssignments(
  q: number,
  mu: api.Rational,
): readonly (readonly [api.Rational, api.Rational])[] {
  const values = normFiber(q, mu);
  const pairs: (readonly [api.Rational, api.Rational])[] = [];
  for (const a of values) {
    for (const b of values) {
      if (
        a.sub(b).denominator !== 1n &&
        a.add(b).sub(mu).denominator !== 1n &&
        a.mul(2).sub(mu).denominator !== 1n &&
        b.mul(2).sub(mu).denominator !== 1n
      ) {
        pairs.push([a, b]);
      }
    }
  }
  return pairs;
}

it('independent norm-fiber counting distinguishes the field-three multiplier branches', () => {
  expect(normFiber(3, new api.Rational(0))).toHaveLength(4);
  expect(normFiber(3, new api.Rational(1, 2))).toHaveLength(4);
  expect(regularAssignments(3, new api.Rational(0))).toHaveLength(0);
  expect(regularAssignments(3, new api.Rational(1, 2))).toHaveLength(8);
});

for (const form of ['sp', 'csp'] as const) {
  it(`keeps the q-free regular formula while rejecting every impossible field-three unit-multiplier class: ${form}`, () => {
    const expressions = [
      verifyDoubleNegativeCase(api, regularCase(form)),
      verifyDoubleNegativeCase(api, regularCase(form, 'positive-two-cycle')),
      verifyDoubleNegativeCase(api, regularCase(form, 'quartic')),
    ];
    expect(expressions.map((expression) => expression.terms.length)).toEqual([8, 0, 0]);
    const values = normFiber(3, new api.Rational(0));
    const spy = vi.spyOn(api.CyclotomicNumber, 'rootOfUnity').mockImplementation(() => {
      throw new Error('Theta was evaluated before class existence was checked');
    });
    try {
      for (const a of values) {
        for (const b of values) {
          for (const expression of expressions) {
            expect(() =>
              expression.specialize({ fieldSize: 3, eigenvalues: { a, b, mu: 0 } }),
            ).toThrow(/regularity/);
          }
        }
      }
      expect(spy).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });
}

it('separates a nonempty eight-point orbit, theta cancellation and an empty torus intersection', () => {
  const values = {
    a: new api.Rational(1, 8),
    b: new api.Rational(5, 8),
    mu: new api.Rational(1, 2),
  };
  const expression = verifyDoubleNegativeCase(api, regularCase('csp'));
  const trivial = expression.specialize({ fieldSize: 3, eigenvalues: values });
  expect(trivial.terms).toHaveLength(8);
  expect(trivial.value.toBigInt()).toBe(8n);
  const cancelled = expression.specialize({
    fieldSize: 3,
    eigenvalues: values,
    character: [1, 0, 0],
  });
  expect(cancelled.terms).toHaveLength(8);
  expect(cancelled.terms.every((term) => term.coefficient === 1n)).toBe(true);
  expect(cancelled.value.toBigInt()).toBe(0n);
  const expected = [1, 3, 5, 7].flatMap((power) =>
    Array.from({ length: 2 }, () =>
      JSON.stringify(api.CyclotomicNumber.rootOfUnity(8, power).toCanonical(8)),
    ),
  );
  expect(cancelled.terms.map((term) => JSON.stringify(term.theta.toCanonical(8))).sort()).toEqual(
    expected.sort(),
  );

  const empty = verifyDoubleNegativeCase(api, regularCase('csp', 'positive-two-cycle'));
  expect(empty.conditions).toEqual(expression.conditions);
  expect(empty.terms).toHaveLength(0);
  const value = empty.specialize({ fieldSize: 3, eigenvalues: values, character: [1, 0] });
  expect(value.value.toBigInt()).toBe(0n);
  expect(value.terms).toHaveLength(0);
  expect(value.determinant.toBigInt()).toBe(1n);
});

it('constructs every norm-pair formula without selecting a finite field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  try {
    for (const c of doubleNegativeCases) {
      verifyDoubleNegativeCase(api, c);
    }
  } finally {
    spy.mockRestore();
  }
});

it('requires both declared quadratic norms and a base-field multiplier', () => {
  const parameter = doubleNegativeParameter(api, regularCase('csp'));
  if (parameter.stratum !== 'regular-norm') {
    throw new Error('Expected regular norm-pair parameters');
  }
  for (const b of [
    api.symbolicElement('b', { fieldDegree: 2 }),
    api.symbolicElement('b', { fieldDegree: 2, norm: api.symbolicConstant(1) }),
    api.symbolicElement('b', { fieldDegree: 1 }),
  ]) {
    const eigenvalues: readonly [api.SymbolicElement, api.SymbolicElement] = [
      parameter.eigenvalues[0],
      b,
    ];
    expect(() =>
      api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0, 1], {
        ...parameter,
        eigenvalues,
      }),
    ).toThrow(/prescribed.*norm|norm.*parameters/);
  }
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0, 1], {
      ...parameter,
      multiplier: api.symbolicElement('other', { fieldDegree: 2 }),
    }),
  ).toThrow(/multiplier.*F_q/);
});

it('snapshots the norm-pair tuple and rejects a nontrivial unipotent choice on a regular class', () => {
  const parameter = doubleNegativeParameter(api, regularCase('sp'));
  if (parameter.stratum !== 'regular-norm') {
    throw new Error('Expected regular norm-pair parameters');
  }
  const eigenvalues: [api.SymbolicElement, api.SymbolicElement] = [...parameter.eigenvalues];
  const expression = api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1, 0, 1], {
    ...parameter,
    eigenvalues,
  });
  eigenvalues[1] = eigenvalues[0];
  expect(expression.elements[1]).toBe(parameter.eigenvalues[1]);
  if (expression.parameter.stratum !== 'regular-norm') {
    throw new Error('Expected regular norm-pair output');
  }
  expect(Object.isFrozen(expression.parameter.eigenvalues)).toBe(true);
  expect((): void => {
    const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
      api.rootdatum('sp', 4),
      [0, 1, 0, 1],
      { ...parameter, unipotent: 'regular' },
    ]);
    if (result !== undefined) {
      throw new Error('An unsupported regular-class unipotent choice was accepted');
    }
  }).toThrow(/torus centralizers/);
});
