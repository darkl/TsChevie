import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { selfDualCases } from './fixtures/deligne-lusztig-self-dual.ts';
import {
  selfDualParameter,
  verifySelfDualCase,
} from './fixtures/verify-deligne-lusztig-self-dual.ts';

for (const c of selfDualCases) {
  it(`exact two-factor symbolic class: ${c.name}`, () => {
    verifySelfDualCase(api, c);
  });
}

it('supplies rooted partitions for the coupled SO4 form without building Green matrices', () => {
  const spy = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green matrix was built');
  });
  try {
    const uc = api.unipotentClasses(api.rootdatum('so', 4), 0);
    expect(uc.typeAClassParameters).toEqual([
      [
        { rootIndices: [0], partition: [1, 1] },
        { rootIndices: [1], partition: [1, 1] },
      ],
      [
        { rootIndices: [0], partition: [1, 1] },
        { rootIndices: [1], partition: [2] },
      ],
      [
        { rootIndices: [0], partition: [2] },
        { rootIndices: [1], partition: [1, 1] },
      ],
      [
        { rootIndices: [0], partition: [2] },
        { rootIndices: [1], partition: [2] },
      ],
    ]);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('keeps both rational regular choices distinct and retains nonsplit q^2 coefficients', () => {
  const cases = selfDualCases.filter(
    (c) => c.form === 'csp' && c.torus === 'quartic' && c.exchanged,
  );
  const expressions = cases.map((c) => verifySelfDualCase(api, c));
  expect(expressions[0].terms.map((t) => t.coefficient.toString())).toEqual([
    '-q^2 + 1',
    '-q^2 + 1',
  ]);
  expect(expressions.slice(1).map((e) => e.centralizerUnipotentClass?.label)).toEqual([
    '2,2(11)',
    '2,2(2)',
  ]);
  expect(expressions.slice(1).map((e) => e.terms.map((t) => t.coefficient.toString()))).toEqual([
    ['1', '1'],
    ['1', '1'],
  ]);
});

it('retains the existing exchanged-factor positive-cycle control', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    relation: 'square-multiplier',
    element: api.symbolicElement('a', { fieldDegree: 2 }),
    multiplier: mu,
  });
  expect(expression.terms.map((t) => t.coefficient.toString())).toEqual(['q^2 + 1', 'q^2 + 1']);
});

it('rejects a nonstable mixed unipotent choice on the exchanged pair, including an empty torus', () => {
  const c = selfDualCases.find((c) => c.form === 'csp' && c.exchanged);
  if (c === undefined) {
    throw new Error('Missing exchanged class');
  }
  const parameter = selfDualParameter(api, c);
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('csp', 4), [], {
      ...parameter,
      unipotentClass: { label: '11,2', characteristic: 0 },
    }),
  ).toThrow(/rational.*label|stable/);
});

it('constructs all two-factor expressions without selecting a finite field or Green factorization', () => {
  const fieldSpy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was selected');
  });
  const kernelSpy = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('A Green matrix was built');
  });
  try {
    for (const c of selfDualCases) {
      verifySelfDualCase(api, c);
    }
    expect(fieldSpy).not.toHaveBeenCalled();
    expect(kernelSpy).not.toHaveBeenCalled();
  } finally {
    fieldSpy.mockRestore();
    kernelSpy.mockRestore();
  }
});
