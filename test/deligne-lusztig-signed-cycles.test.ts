import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as orbit from '../src/unipotent/class-functions/symbolic/WeylExpressionOrbit.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { polynomialSymplecticCounts } from './fixtures/SymplecticPolynomialOracle.ts';
import { signedCycleFixtures } from './fixtures/deligne-lusztig-signed-cycles.ts';
import {
  regularCycleParameter,
  verifyRegularCycleFixtures,
  verifyRegularCycleNames,
  verifyPolynomialCounts,
} from './fixtures/verify-deligne-lusztig-signed-cycles.ts';

it('counts the small symplectic polynomial classes independently of production matching', () => {
  expect(Object.fromEntries(polynomialSymplecticCounts(2, 1, 1))).toEqual({ '|1': 1 });
  expect(Object.fromEntries(polynomialSymplecticCounts(2, 2, 1))).toEqual({ '|2': 1 });
  expect(Object.fromEntries(polynomialSymplecticCounts(2, 3, 1))).toEqual({
    '3|': 1,
    '|3': 1,
    '|2,1': 1,
  });
  expect(Object.fromEntries(polynomialSymplecticCounts(3, 1, 2))).toEqual({ '1|': 1, '|1': 2 });
  expect(Object.fromEntries(polynomialSymplecticCounts(3, 3, 1))).toEqual({
    '2|1': 1,
    '3|': 4,
    '|3': 4,
    '|2,1': 2,
  });
  expect(Object.fromEntries(polynomialSymplecticCounts(3, 3, 2))).toEqual({
    '|2,1': 4,
    '1|1,1': 1,
    '|3': 4,
    '3|': 4,
    '1|2': 2,
  });
  expect(Object.fromEntries(polynomialSymplecticCounts(5, 3, 1))).toEqual({
    '2|1': 8,
    '3|': 20,
    '|2,1': 12,
    '2,1|': 4,
    '|3': 20,
    '1|1,1': 1,
    '1|2': 6,
  });
  expect(Object.fromEntries(polynomialSymplecticCounts(5, 3, 2))).toEqual({
    '|2,1': 18,
    '1|2': 12,
    '1,1|1': 3,
    '|3': 20,
    '3|': 20,
    '2|1': 9,
    '|1,1,1': 1,
    '2,1|': 6,
    '1|1,1': 6,
  });
});

it('returns exact full rank-three theta trees and coefficients through the exported API', () => {
  expect(verifyRegularCycleFixtures(api)).toBe(6);
});

for (const q of [2, 3, 5]) {
  for (const rank of [1, 2, 3]) {
    for (const form of ['sp', 'csp'] as const) {
      it(`matches the independent polynomial count ${form}${2 * rank} q=${q} mu=1`, () => {
        expect(verifyPolynomialCounts(api, q, rank, 1, form)).toBeGreaterThan(0);
      });
    }
    if (q !== 2) {
      it(`matches the independent nonsquare-multiplier count csp${2 * rank} q=${q}`, () => {
        expect(verifyPolynomialCounts(api, q, rank, 2, 'csp')).toBeGreaterThan(0);
      });
    }
  }
}

for (const form of ['sp', 'csp'] as const) {
  it(`matches cycles at rank ten without enumerating the Weyl group: ${form}`, () => {
    const spies = [
      vi.spyOn(orbit, 'rationalWeylExpressionPoints').mockImplementation(() => {
        throw new Error('A full Weyl orbit was enumerated');
      }),
      vi.spyOn(field, 'finiteField').mockImplementation(() => {
        throw new Error('A field was chosen');
      }),
      vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
        throw new Error('A Green table was constructed');
      }),
    ];
    try {
      for (const sign of [1, -1] as const) {
        let word = Array.from({ length: 9 }, (_, i) => i + 1);
        if (sign === -1) {
          word = [0, ...word];
        }
        const parameter = regularCycleParameter(
          api,
          [{ length: 10, sign, name: 'a' }],
          form === 'csp',
        );
        const expression = api.deligneLusztigExpression(
          api.rootdatum(form, 20),
          word,
          parameter,
          20,
        );
        expect(expression.terms).toHaveLength(20);
        expect(expression.conditions).toHaveLength(100);
        expect(() =>
          api.deligneLusztigExpression(api.rootdatum(form, 20), word, parameter, 19),
        ).toThrow(/maximumTerms/);
      }
      expect(spies.every((spy) => spy.mock.calls.length === 0)).toBe(true);
    } finally {
      for (const spy of spies) {
        spy.mockRestore();
      }
    }
  });
  it(`keeps regularity, empty intersections and theta cancellation separate: ${form}`, () => {
    const c = signedCycleFixtures(form === 'csp')[0];
    const parameter = regularCycleParameter(api, c.cycles, form === 'csp');
    const G = api.rootdatum(form, 6);
    const expression = api.deligneLusztigExpression(G, c.word, parameter);
    expect(expression.terms).toHaveLength(8);
    const eigenvalues = { a: new api.Rational(1, 4), b: new api.Rational(1, 26), mu: 0 };
    expect(expression.specialize({ fieldSize: 5, eigenvalues }).value.toBigInt()).toBe(8n);
    let character = [2, 0];
    if (form === 'csp') {
      character = [...character, 0];
    }
    expect(expression.specialize({ fieldSize: 5, eigenvalues, character }).value.toBigInt()).toBe(
      -8n,
    );
    character[0] = 1;
    expect(expression.specialize({ fieldSize: 5, eigenvalues, character }).value.toBigInt()).toBe(
      0n,
    );
    const empty = api.deligneLusztigExpression(G, [], parameter);
    expect(empty.terms).toHaveLength(0);
    expect(empty.conditions).toEqual(expression.conditions);
    expect(empty.specialize({ fieldSize: 5, eigenvalues }).value.toBigInt()).toBe(0n);
    expect(() =>
      empty.specialize({ fieldSize: 3, eigenvalues: { a: 0, b: new api.Rational(1, 10), mu: 0 } }),
    ).toThrow(/regularity/);
  });
}

for (const form of ['sp', 'csp'] as const) {
  it(`agrees with each established regular C2 chart: ${form}`, () => {
    const G = api.rootdatum(form, 4);
    let mu = api.symbolicConstant(1);
    if (form === 'csp') {
      mu = api.symbolicElement('mu', { fieldDegree: 1 });
    }
    const a = api.symbolicElement('a', { fieldDegree: 1 });
    const b = api.symbolicElement('b', { fieldDegree: 1 });
    const na = api.symbolicElement('a', { fieldDegree: 2, norm: mu });
    const nb = api.symbolicElement('b', { fieldDegree: 2, norm: mu });
    const positive = api.symbolicElement('c', { fieldDegree: 2 });
    const negative = api.symbolicElement('c', { fieldDegree: 4, norm: mu, normToDegree: 2 });
    const cases: readonly {
      readonly word: readonly number[];
      readonly legacy: api.SymplecticExpressionParameter;
      readonly cycles: readonly api.SymplecticRegularCycle[];
    }[] = [
      {
        word: [],
        legacy: {
          kind: 'symplectic',
          stratum: 'regular-split',
          eigenvalues: [a, b],
          multiplier: mu,
        },
        cycles: [
          { length: 1, sign: 1, element: a },
          { length: 1, sign: 1, element: b },
        ],
      },
      {
        word: [0, 1, 0, 1],
        legacy: {
          kind: 'symplectic',
          stratum: 'regular-norm',
          eigenvalues: [na, nb],
          multiplier: mu,
        },
        cycles: [
          { length: 1, sign: -1, element: na },
          { length: 1, sign: -1, element: nb },
        ],
      },
      {
        word: [0],
        legacy: {
          kind: 'symplectic',
          stratum: 'regular-split-norm',
          eigenvalues: [a, nb],
          multiplier: mu,
        },
        cycles: [
          { length: 1, sign: 1, element: a },
          { length: 1, sign: -1, element: nb },
        ],
      },
      {
        word: [0, 1, 0],
        legacy: { kind: 'symplectic', stratum: 'quadratic', element: positive, multiplier: mu },
        cycles: [{ length: 2, sign: 1, element: positive }],
      },
      {
        word: [0, 1],
        legacy: { kind: 'symplectic', stratum: 'quartic', element: negative, multiplier: mu },
        cycles: [{ length: 2, sign: -1, element: negative }],
      },
    ];
    for (const c of cases) {
      const legacy = api.deligneLusztigExpression(G, c.word, c.legacy);
      const current = api.deligneLusztigExpression(G, c.word, {
        kind: 'symplectic',
        stratum: 'regular-cycles',
        cycles: c.cycles,
        multiplier: mu,
      });
      const expected = legacy.terms
        .map((term) => {
          let argument = term.theta.argument;
          if (c.word.length === 1) {
            if (form === 'csp') {
              argument = [argument[2], argument[0], mu.expression];
            } else {
              argument = [argument[1], argument[0]];
            }
          }
          return JSON.stringify({
            coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
            argument,
          });
        })
        .sort();
      const actual = current.terms
        .map((term) =>
          JSON.stringify({
            coefficient: api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
            argument: term.theta.argument,
          }),
        )
        .sort();
      expect(actual).toEqual(expected);
      expect(current.torus.F).toEqual(legacy.torus.F);
      if (c.word.length === 1) {
        expect(current.coordinateWeights[0]).toEqual(
          legacy.coordinateWeights[legacy.coordinateWeights.length - 1],
        );
        expect(current.coordinateWeights[1]).toEqual(legacy.coordinateWeights[0]);
      }
    }
  });
  it(`transports the full defining frame, torus and theta weights: ${form}`, () => {
    const G = api.rootdatum(form, 6);
    const change = identity(G.rank).map((row) => [...row]);
    change[0][1] = 2;
    change[1][2] = 1;
    if (form === 'csp') {
      change[2][3] = 1;
    }
    const order = [2, 0, 1];
    const transformed = new api.RootDatum(
      multiply(
        order.map((i) => G.simpleroots[i]),
        change,
      ),
      multiply(
        order.map((i) => G.simplecoroots[i]),
        transpose(integerInverse(change)),
      ),
    );
    const coset = api.spets(transformed);
    for (const c of signedCycleFixtures(form === 'csp')) {
      const parameter = regularCycleParameter(api, c.cycles, form === 'csp');
      const original = api.deligneLusztigExpression(G, c.word, parameter);
      const actual = api.deligneLusztigExpression(
        coset,
        c.word.map((i) => order.indexOf(i)),
        parameter,
      );
      expect(actual.group).toBe(transformed);
      expect(actual.coset).toBe(coset);
      expect(actual.torus.parent).toBe(coset);
      expect(actual.weightFrame).toEqual(multiply(original.weightFrame, change));
      expect(actual.coordinateWeights).toEqual(multiply(original.coordinateWeights, change));
      expect(actual.torus.F).toEqual(
        multiply(multiply(integerInverse(change), original.torus.F), change),
      );
      expect(actual.terms).toEqual(original.terms);
      expect(actual.conditions).toEqual(original.conditions);
    }
  });
}

it('validates intermediate norms, rank and multiplier even when torus types do not match', () => {
  const G = api.rootdatum('csp', 6);
  const c = signedCycleFixtures(true)[0];
  const parameter = regularCycleParameter(api, c.cycles, true);
  const mu = parameter.multiplier;
  expect(() =>
    api.deligneLusztigExpression(G, [], { ...parameter, cycles: [parameter.cycles[0]] }),
  ).toThrow(/sum/);
  expect(() =>
    api.deligneLusztigExpression(G, [], {
      ...parameter,
      cycles: [
        parameter.cycles[0],
        { ...parameter.cycles[1], element: api.symbolicElement('b', { fieldDegree: 4 }) },
      ],
    }),
  ).toThrow(/intermediate norm/);
  expect(() =>
    api.deligneLusztigExpression(G, [], {
      ...parameter,
      cycles: [
        parameter.cycles[0],
        { ...parameter.cycles[1], element: api.symbolicElement('b', { fieldDegree: 2, norm: mu }) },
      ],
    }),
  ).toThrow(/degree|norm/);
  expect(() =>
    api.deligneLusztigExpression(G, [], {
      ...parameter,
      multiplier: api.symbolicElement('mu', { fieldDegree: 2 }),
    }),
  ).toThrow(/F_q/);
  expect(() => api.deligneLusztigExpression(api.rootdatum('sp', 6), [], parameter)).toThrow(
    /multiplier one/,
  );
  const repeated = {
    length: 1,
    sign: 1 as const,
    element: api.symbolicElement('a', { fieldDegree: 1 }),
  };
  expect(() =>
    api.deligneLusztigExpression(G, [], { ...parameter, cycles: [repeated, repeated, repeated] }),
  ).toThrow(/collision/);
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('sp', 4), [], {
      kind: 'symplectic',
      stratum: 'regular-cycles',
      cycles: [
        {
          length: 2,
          sign: 1,
          element: api.symbolicElement('a', { fieldDegree: 2, norm: api.symbolicConstant(1) }),
        },
      ],
    }),
  ).toThrow(/collision/);
});

it('retains the intermediate target and accepts a Frobenius-conjugate norm representative', () => {
  const parameter = regularCycleParameter(api, signedCycleFixtures(true)[0].cycles, true);
  const cycles = [...parameter.cycles];
  cycles[1] = { ...cycles[1], element: api.symbolicFrobenius(cycles[1].element) };
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 6), [2, 1, 0, 1], {
    ...parameter,
    cycles,
  });
  expect(expression.terms).toHaveLength(8);
  expect(expression.coordinates.map((value) => value.field.degree)).toEqual([1, 4, 1]);
  expect(expression.coordinates[1].constraints).toContainEqual({
    kind: 'norm',
    value: expression.coordinates[1].expression,
    fromDegree: 4,
    toDegree: 2,
    equals: parameter.multiplier.expression,
  });
  expect(expression.elements[1].constraints).toEqual(parameter.cycles[1].element.constraints);
});

it('requires the certified Sp/GSp lattice and split ambient Frobenius', () => {
  const parameter = regularCycleParameter(api, signedCycleFixtures(false)[0].cycles, false);
  expect(() => api.deligneLusztigExpression(api.rootdatum('psp', 6), [], parameter)).toThrow(
    /certified/,
  );
  const G = api.rootdatum('sp', 6);
  const product = new api.RootDatum(
    G.simpleroots.map((row) => [...row, 0]),
    G.simplecoroots.map((row) => [...row, 0]),
  );
  expect(() => api.deligneLusztigExpression(product, [], parameter)).toThrow(/certified/);
  const H = api.rootdatum('csp', 6);
  const nonsplitCenter = api.spets(
    H,
    identity(H.rank).map((row) => row.map((value) => -value)),
  );
  expect(() => api.deligneLusztigExpression(nonsplitCenter, [], parameter)).toThrow(/certified/);
});

it('snapshots signed-cycle declarations and rejects nontrivial unipotence', () => {
  const cycle = {
    length: 3,
    sign: 1 as const,
    element: api.symbolicElement('a', { fieldDegree: 3 }),
  };
  const parameter = {
    kind: 'symplectic' as const,
    stratum: 'regular-cycles' as const,
    cycles: [cycle],
  };
  const G = api.rootdatum('sp', 6);
  const expression = api.deligneLusztigExpression(G, [1, 2], parameter);
  cycle.length = 1;
  if (expression.parameter.stratum !== 'regular-cycles') {
    throw new Error('Missing regular cycle output');
  }
  expect(expression.parameter.cycles[0].length).toBe(3);
  expect(Object.isFrozen(expression.parameter.cycles)).toBe(true);
  expect(Object.isFrozen(expression.parameter.cycles[0])).toBe(true);
  expect((): void => {
    const result: unknown = Reflect.apply(api.deligneLusztigExpression, undefined, [
      G,
      [],
      { ...parameter, unipotent: 'regular' },
    ]);
    if (result !== undefined) {
      throw new Error('Nontrivial unipotence was accepted');
    }
  }).toThrow(/torus centralizer/);
});

it('retains the rank-general determinant and a genuine nonsquare-multiplier regular class', () => {
  const c = signedCycleFixtures(true)[0];
  const parameter = regularCycleParameter(api, c.cycles, true);
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 6), c.word, parameter);
  expect(expression.determinant).toEqual({
    kind: 'power',
    value: parameter.multiplier.expression,
    exponent: 3,
  });
  const result = expression.specialize({
    fieldSize: 3,
    eigenvalues: { a: 0, b: new api.Rational(1, 20), mu: new api.Rational(1, 2) },
  });
  expect(result.value.toBigInt()).toBe(8n);
  expect(result.determinant.toBigInt()).toBe(-1n);
});

it('keeps torus coordinate names fresh for caller-supplied variables', () => {
  verifyRegularCycleNames(api);
});
