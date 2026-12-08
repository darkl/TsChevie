import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { quadraticStratumCases } from './fixtures/deligne-lusztig-quadratic-strata.ts';
import {
  verifyQuadraticStratumCase,
  verifyQuadraticStratumSpecializations,
} from './fixtures/verify-deligne-lusztig-quadratic-strata.ts';

for (const c of quadraticStratumCases) {
  it(`constructs the complete exact quadratic stratum: ${c.name}`, () => {
    verifyQuadraticStratumCase(api, c);
  });
}

for (const c of quadraticStratumCases) {
  let fields = [4, 5];
  if (c.form === 'csp') {
    fields = [3, 4, 5];
  }
  if (c.branch === 'square-multiplier') {
    fields = [3, 5, 9];
  }
  for (const q of fields) {
    it(`specializes nonregular quadratic terms after formal checks: ${c.name} q=${q}`, () => {
      expect(verifyQuadraticStratumSpecializations(api, c, q)).toBeGreaterThanOrEqual(5);
    });
  }
}

it('constructs every nonregular quadratic formula without choosing a finite field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was chosen');
  });
  try {
    for (const c of quadraticStratumCases) {
      verifyQuadraticStratumCase(api, c);
    }
  } finally {
    spy.mockRestore();
  }
});

it('distinguishes the three quadratic centralizer Green polynomials coefficient by coefficient', () => {
  const G = api.rootdatum('csp', 4);
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const parameters: readonly api.SymplecticExpressionParameter[] = [
    {
      kind: 'symplectic',
      stratum: 'quadratic',
      element: api.symbolicElement('a', { fieldDegree: 1 }),
      multiplier: mu,
    },
    {
      kind: 'symplectic',
      stratum: 'quadratic',
      element: api.symbolicElement('a', { fieldDegree: 2, norm: mu }),
      multiplier: mu,
    },
    {
      kind: 'symplectic',
      stratum: 'quadratic',
      element: api.symbolicElement('a', { fieldDegree: 2 }),
      multiplier: mu,
      relation: 'square-multiplier',
    },
  ];
  const coefficients = parameters.map((parameter) =>
    api
      .deligneLusztigExpression(G, [0, 1, 0], parameter)
      .terms.map((term) => api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1)),
  );
  expect(coefficients).toEqual([
    [
      [
        [0, ['1']],
        [2, ['-1']],
      ],
      [
        [0, ['1']],
        [2, ['-1']],
      ],
    ],
    [
      [
        [0, ['1']],
        [2, ['1']],
      ],
      [
        [0, ['1']],
        [2, ['1']],
      ],
    ],
    [
      [
        [0, ['1']],
        [4, ['1']],
      ],
      [
        [0, ['1']],
        [4, ['1']],
      ],
    ],
  ]);
});

it('validates equality, outside-field and characteristic conditions before specialization', () => {
  const c = quadraticStratumCases.find(
    (item) => item.branch === 'square-multiplier' && item.unipotent === 'identity',
  );
  if (c === undefined) {
    throw new Error('Missing independent square-multiplier fixture');
  }
  const expression = verifyQuadraticStratumCase(api, c);
  expect(expression.elements[0].constraints).toEqual([]);
  expect(() =>
    expression.specialize({ fieldSize: 5, eigenvalues: { a: new api.Rational(1, 8), mu: 0 } }),
  ).toThrow(/equality/);
  expect(() =>
    expression.specialize({
      fieldSize: 5,
      eigenvalues: { a: new api.Rational(1, 4), mu: new api.Rational(1, 2) },
    }),
  ).toThrow(/regularity/);
  expect(() =>
    expression.specialize({ fieldSize: 2, eigenvalues: { a: new api.Rational(1, 3), mu: 0 } }),
  ).toThrow(/characteristic/);

  const base = api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: api.symbolicElement('a', { fieldDegree: 1 }),
  });
  expect(() =>
    base.specialize({ fieldSize: 3, eigenvalues: { a: new api.Rational(1, 2) } }),
  ).toThrow(/regularity/);
});

it('retains an explicitly supplied negative norm on the same shared element records', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const minus = api.symbolicConstant(-1);
  const negativeMu: api.SymbolicElement = {
    expression: { kind: 'product', factors: [minus.expression, mu.expression] },
    field: mu.field,
    variables: mu.variables,
    constraints: minus.constraints,
  };
  const a = api.symbolicElement('a', { fieldDegree: 2, norm: negativeMu });
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: a,
    multiplier: mu,
    relation: 'square-multiplier',
  });
  expect(expression.elements).toContain(a);
  expect(expression.elements[0].constraints).toEqual(a.constraints);
  expect(expression.terms.map((term) => term.theta.argument)).toEqual([
    [a.expression, mu.expression],
    [{ kind: 'product', factors: [minus.expression, a.expression] }, mu.expression],
  ]);
});

it('keeps impossible or unverified quadratic strata explicit', () => {
  const a = api.symbolicElement('a', { fieldDegree: 2 });
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('sp', 4), [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      element: a,
      relation: 'square-multiplier',
    }),
  ).toThrow(/nonsquare multiplier/);
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      element: api.symbolicElement('a', { fieldDegree: 2, norm: mu }),
      multiplier: mu,
      relation: 'square-multiplier',
    }),
  ).toThrow(/N\(a\)=-mu/);
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      element: a,
      multiplier: mu,
      relation: 'base-field',
    }),
  ).toThrow(/declared base/);
});
