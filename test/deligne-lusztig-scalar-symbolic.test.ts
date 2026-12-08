import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import {
  scalarSymbolicCases,
  verifyScalarIdentity,
  verifyScalarSymbolicCase,
  verifyScalarSpecialization,
  scalarSymbolicParameter,
} from './fixtures/verify-deligne-lusztig-scalar.ts';

for (const form of ['sp', 'csp'] as const) {
  it(`constructs the scalar semisimple signed degree for ${form}`, () => {
    verifyScalarIdentity(api, form);
  });
}

for (const form of ['sp', 'csp'] as const) {
  for (const value of [1, -1] as const) {
    it(`accepts the shared constant scalar ${value} for ${form}`, () => {
      let multiplier = api.symbolicConstant(1);
      if (form === 'csp') {
        multiplier = api.symbolicElement('mu', { fieldDegree: 1 });
      }
      const expression = api.deligneLusztigExpression(api.rootdatum(form, 4), [0, 1, 0], {
        kind: 'symplectic',
        stratum: 'quadratic',
        relation: 'scalar',
        element: api.symbolicConstant(value),
        multiplier,
      });
      expect(expression.terms).toHaveLength(1);
      expect(
        api.CyclotomicHalfPolynomial.of(expression.terms[0].coefficient).toCanonical(1),
      ).toEqual([
        [0, ['1']],
        [8, ['-1']],
      ]);
      let argument: readonly api.EigenvalueExpression[] = [{ kind: 'constant', value }];
      if (form === 'csp') {
        argument = [...argument, { kind: 'constant', value: 1 }];
      }
      expect(expression.terms[0].theta.argument).toEqual(argument);
    });
  }
}

it('constructs all scalar coefficients before selecting a numerical field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  try {
    verifyScalarIdentity(api, 'sp');
    verifyScalarIdentity(api, 'csp');
    for (const c of scalarSymbolicCases()) {
      verifyScalarSymbolicCase(api, c);
    }
  } finally {
    spy.mockRestore();
  }
});

for (const c of scalarSymbolicCases()) {
  it(`constructs the exact scalar Green coefficient: ${c.form} p=${c.characteristic} ${c.label}`, () => {
    verifyScalarSymbolicCase(api, c);
  });
  let fields = [3, 5];
  if (c.characteristic === 2) {
    fields = [2, 4];
  }
  for (const q of fields) {
    it(`specializes scalar coefficients after formal checks: ${c.form} q=${q} ${c.label}`, () => {
      expect(verifyScalarSpecialization(api, c.form, q, c)).toBeGreaterThanOrEqual(3);
    });
  }
}

for (const form of ['sp', 'csp'] as const) {
  for (const q of [2, 3, 4, 5]) {
    it(`keeps the default scalar identity degree valid for ${form} q=${q}`, () => {
      expect(verifyScalarSpecialization(api, form, q)).toBeGreaterThanOrEqual(3);
    });
  }
}

it('validates the scalar equation and the named rational-column characteristic before evaluation', () => {
  const odd = verifyScalarSymbolicCase(api, scalarSymbolicCases()[0]);
  const evenCase = scalarSymbolicCases().find((c) => c.characteristic === 2);
  if (evenCase === undefined) {
    throw new Error('Expected characteristic-two scalar fixture');
  }
  const even = verifyScalarSymbolicCase(api, evenCase);
  expect(() => odd.specialize({ fieldSize: 2, eigenvalues: { a: 0 } })).toThrow(/characteristic/);
  expect(() => even.specialize({ fieldSize: 3, eigenvalues: { a: 0 } })).toThrow(/characteristic/);
  const csp = verifyScalarIdentity(api, 'csp');
  expect(() =>
    csp.specialize({ fieldSize: 5, eigenvalues: { a: 0, mu: new api.Rational(1, 4) } }),
  ).toThrow(/equality/);
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      relation: 'scalar',
      element: api.symbolicElement('a', { fieldDegree: 2 }),
    }),
  ).toThrow(/a in F_q/);
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      relation: 'scalar',
      element: api.symbolicElement('a', { fieldDegree: 1 }),
      unipotentClass: { label: '211', characteristic: 0 },
    }),
  ).toThrow(/exact rational unipotent label/);
  expect((): void => {
    // Exercise invalid JavaScript input beyond the precise TypeScript parameter union.
    const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
      api.rootdatum('sp', 4),
      [0, 1, 0],
      { ...scalarSymbolicParameter(api, 'sp'), unipotent: 'regular' },
    ]);
    if (result !== undefined) {
      throw new Error('Invalid scalar alias was accepted');
    }
  }).toThrow(/rational unipotent label/);
});

it('snapshots the named scalar class selection without retaining unrelated caller properties', () => {
  const selection = { label: '22(11)', characteristic: 0 as const, context: ['caller-owned'] };
  const expression = api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1, 0], {
    ...scalarSymbolicParameter(api, 'sp'),
    unipotentClass: selection,
  });
  selection.label = '4(11)';
  if (expression.parameter.stratum !== 'quadratic' || expression.parameter.relation !== 'scalar') {
    throw new Error('Expected scalar expression');
  }
  expect(expression.parameter.unipotentClass).toEqual({ label: '22(11)', characteristic: 0 });
  expect(Object.isFrozen(expression.parameter.unipotentClass)).toBe(true);
});
