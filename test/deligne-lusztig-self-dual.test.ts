import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { selfDualCases } from './fixtures/deligne-lusztig-self-dual.ts';
import {
  selfDualParameter,
  verifySelfDualCase,
  verifySelfDualSpecialization,
} from './fixtures/verify-deligne-lusztig-self-dual.ts';

for (const c of selfDualCases) {
  it(`exact two-factor symbolic class: ${c.name}`, () => {
    verifySelfDualCase(api, c);
  });
  for (const q of [3, 5, 9]) {
    it(`exact later values with every rational label: ${c.name} q=${q}`, () => {
      expect(verifySelfDualSpecialization(api, c, q)).toBeGreaterThanOrEqual(3);
    });
  }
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
    expect(api.unipotentClasses(api.rootdatum('so', 4), 2).typeAClassParameters).toEqual(
      uc.typeAClassParameters,
    );
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('requires an exact rational label rather than silently ignoring a scalar unipotent selector', () => {
  const c = selfDualCases[0];
  expect((): void => {
    const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
      api.rootdatum(c.form, 4),
      c.word,
      { ...selfDualParameter(api, c), unipotent: 'regular' },
    ]);
    if (result !== undefined) {
      throw new Error('An ambiguous unipotent selector was accepted');
    }
  }).toThrow(/rational.*label/);
});

it('keeps odd-characteristic and multiplier-branch guards even on empty intersections', () => {
  const split = verifySelfDualCase(api, selfDualCases[0]);
  expect(() => split.specialize({ fieldSize: 2, eigenvalues: { a: 0 } })).toThrow(/characteristic/);
  const c = selfDualCases.find((c) => c.form === 'csp' && c.exchanged && c.torus === 'split');
  if (c === undefined) {
    throw new Error('Missing exchanged empty intersection');
  }
  const empty = verifySelfDualCase(api, c);
  expect(empty.terms).toHaveLength(0);
  expect(() => empty.specialize({ fieldSize: 3, eigenvalues: { a: 0, mu: 0 } })).toThrow(
    /regularity/,
  );
  const spy = vi.spyOn(api.CyclotomicNumber, 'rootOfUnity').mockImplementation(() => {
    throw new Error('Theta was evaluated');
  });
  try {
    expect(() => empty.specialize({ fieldSize: 4, eigenvalues: { a: 0, mu: 0 } })).toThrow(
      /characteristic/,
    );
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('defaults to identity, snapshots the exact rational label and retains nonempty cancellation', () => {
  const c = selfDualCases.find((c) => c.form === 'csp' && c.exchanged && c.torus === 'quartic');
  if (c === undefined) {
    throw new Error('Missing exchanged quartic case');
  }
  const parameter = selfDualParameter(api, c);
  const label = { label: '2,2(2)', characteristic: 0 as const };
  const regular = api.deligneLusztigExpression(api.rootdatum('csp', 4), c.word, {
    ...parameter,
    unipotentClass: label,
  });
  label.label = '11,11';
  expect(regular.parameter.unipotentClass?.label).toBe('2,2(2)');
  expect(regular.centralizerUnipotentClass.label).toBe('2,2(2)');
  expect(regular.centralizerUnipotentClass.componentRepresentative).toBe(1);
  expect(Object.isFrozen(regular.parameter.unipotentClass)).toBe(true);
  const { unipotentClass, ...identityParameter } = parameter;
  expect(unipotentClass.label).toBe('11,11');
  const identity = api.deligneLusztigExpression(api.rootdatum('csp', 4), c.word, identityParameter);
  expect(identity.centralizerUnipotentClass.label).toBe('11,11');
  const value = identity.specialize({
    fieldSize: 3,
    eigenvalues: { a: new api.Rational(1, 4), mu: new api.Rational(1, 2) },
    character: [1, 0],
  });
  expect(value.terms).toHaveLength(2);
  expect(value.value.toBigInt()).toBe(0n);
});

it('keeps the -1 multiplier in its correct branch over F3 and F9', () => {
  const G = api.rootdatum('csp', 4);
  const mu = api.symbolicConstant(-1);
  const split = api.deligneLusztigExpression(G, [0], {
    kind: 'symplectic',
    stratum: 'self-dual-pair',
    element: api.symbolicElement('a', { fieldDegree: 1 }),
    multiplier: mu,
    unipotentClass: { label: '2,11', characteristic: 0 },
  });
  const exchanged = api.deligneLusztigExpression(G, [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'self-dual-pair',
    element: api.symbolicElement('a', { fieldDegree: 2 }),
    multiplier: mu,
  });
  expect(split.connectedCentralizer.phi.slice(0, 2)).toEqual([0, 1]);
  expect(exchanged.connectedCentralizer.phi.slice(0, 2)).toEqual([1, 0]);
  for (const a of [0, new api.Rational(1, 2)]) {
    expect(() => split.specialize({ fieldSize: 3, eigenvalues: { a } })).toThrow(/equality/);
  }
  const a = new api.Rational(1, 4);
  expect(exchanged.specialize({ fieldSize: 3, eigenvalues: { a } }).value.toBigInt()).toBe(20n);
  expect(split.specialize({ fieldSize: 9, eigenvalues: { a } }).value.toBigInt()).toBe(2n);
  expect(() => exchanged.specialize({ fieldSize: 9, eigenvalues: { a } })).toThrow(/regularity/);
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
