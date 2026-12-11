import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as orbit from '../src/unipotent/class-functions/symbolic/WeylExpressionOrbit.js';
import * as field from '../src/unipotent/FiniteField.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { repeatedTorusWord } from './fixtures/deligne-lusztig-repeated-cycles.ts';
import { selfDualCycleFixtures } from './fixtures/deligne-lusztig-self-dual-cycles.ts';
import {
  verifySelfDualCycleCase,
  verifySelfDualCycleRankTwo,
  verifySymplecticIdentityOracleSources,
  verifySelfDualCycleSpecializations,
  selfDualCycleParameter,
} from './fixtures/verify-deligne-lusztig-self-dual-cycles.ts';

for (const form of ['sp', 'csp'] as const) {
  for (const fixture of selfDualCycleFixtures) {
    if (form === 'sp' && fixture.similitudeOnly === true) {
      continue;
    }
    it(`${form}: ${fixture.name} retains every labeled point and exact symplectic Green degree`, () => {
      verifySelfDualCycleCase(api, fixture, form);
    });
  }
}

it('pins the fifteen complete rank-two/rank-three identity Green rows to Julia', () => {
  expect(verifySymplecticIdentityOracleSources(api)).toBe(15);
});

it('agrees with all established rank-two identity rational-class fixtures', () => {
  expect(verifySelfDualCycleRankTwo(api)).toBe(15);
});

it('keeps class existence, empty intersections and character cancellation separate', () => {
  expect(verifySelfDualCycleSpecializations(api)).toBe(3);
});

for (const degree of [1, 2]) {
  it(`merges only identical self-dual orbits and preserves original domains: degree ${degree}`, () => {
    const fixture = selfDualCycleFixtures.find(
      (c) => c.blocks.length === 1 && c.blocks[0].rank === 2 && c.blocks[0].degree === degree,
    );
    if (fixture === undefined) {
      throw new Error('Missing scalar symplectic fixture');
    }
    const parameter = selfDualCycleParameter(api, fixture, true);
    const group = api.rootdatum('csp', 4 * degree);
    const word = repeatedTorusWord(fixture.torus);
    const whole = api.deligneLusztigExpression(group, word, parameter);
    const element = parameter.selfDualBlocks[0].element;
    let other = api.symbolicFrobenius(element);
    if (degree === 1) {
      other = {
        ...element,
        variables: [...element.variables, ...parameter.multiplier.variables],
        expression: {
          kind: 'product',
          factors: [
            parameter.multiplier.expression,
            { kind: 'power', value: element.expression, exponent: -1 },
          ],
        },
      };
    }
    const divided = api.deligneLusztigExpression(group, word, {
      ...parameter,
      selfDualBlocks: [
        { rank: 1, element },
        { rank: 1, element: other },
      ],
    });
    expect(divided.terms).toEqual(whole.terms);
    expect(divided.conditions).toEqual(whole.conditions);
    expect(divided.parameter).toMatchObject({ selfDualBlocks: [{ rank: 2, element }] });
  });
}

it('retains two independent self-dual eigenvalue labels when their Green degrees agree', () => {
  const a = api.symbolicElement('a', { fieldDegree: 1 });
  const b = api.symbolicElement('b', { fieldDegree: 1 });
  const expression = api.deligneLusztigExpression(api.rootdatum('sp', 4), [], {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      { rank: 1, element: a },
      { rank: 1, element: b },
    ],
  });
  expect(expression.terms).toHaveLength(2);
  expect(expression.terms.map((term) => term.theta.argument)).toEqual([
    [a.expression, b.expression],
    [b.expression, a.expression],
  ]);
  expect(
    expression
      .specialize({
        fieldSize: 3,
        eigenvalues: { a: 0, b: new api.Rational(1, 2) },
        character: [0, 0],
      })
      .value.equals(32),
  ).toBe(true);
  expect(() =>
    expression.specialize({ fieldSize: 3, eigenvalues: { a: 0, b: 0 }, character: [0, 0] }),
  ).toThrow(RangeError);
});

it('validates symplectic ranks, orbit fields and exact-label selection', () => {
  const group = api.rootdatum('csp', 4);
  const a = api.symbolicElement('a', { fieldDegree: 1 });
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const parameter: api.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    multiplier: mu,
    selfDualBlocks: [{ rank: 2, element: a }],
  };
  for (const rank of [0, -1, 0.5, NaN, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() =>
      api.deligneLusztigExpression(group, [], {
        ...parameter,
        selfDualBlocks: [{ rank, element: a }],
      }),
    ).toThrow(/self-dual|rank/);
  }
  expect(() =>
    api.deligneLusztigExpression(group, [], {
      ...parameter,
      selfDualBlocks: [{ rank: 1, element: api.symbolicElement('a', { fieldDegree: 3 }) }],
    }),
  ).toThrow(/degree/);
  const selected = {
    ...parameter,
    selfDualBlocks: [{ rank: 2, element: a, unipotentPartition: [2, 2] }],
  };
  expect(() => api.deligneLusztigExpression(group, [], selected)).toThrow(
    /rational unipotentClass/,
  );
  expect(() =>
    api.deligneLusztigExpression(api.rootdatum('sp', 4), [], {
      ...parameter,
      multiplier: api.symbolicConstant(1),
      selfDualBlocks: [{ rank: 1, element: api.symbolicElement('a', { fieldDegree: 2 }) }],
    }),
  ).toThrow(/nonsquare/);
  const bad: api.SymplecticSemisimpleCycleParameter = {
    ...parameter,
    // @ts-expect-error Self-dual blocks are an array.
    selfDualBlocks: { rank: 2, element: a },
  };
  expect(() => api.deligneLusztigExpression(group, [], bad)).toThrow(RangeError);
});

for (const form of ['sp', 'csp'] as const) {
  it(`retains the original integral lattice and root indices for symplectic blocks: ${form}`, () => {
    const fixture = selfDualCycleFixtures.find(
      (c) => c.name === 'independent eigenspace labels false',
    );
    if (fixture === undefined) {
      throw new Error('Missing labeled centralizer fixture');
    }
    const group = api.rootdatum(form, 6);
    const change = identity(group.rank).map((row) => [...row]);
    change[0][1] = 2;
    change[1][2] = 1;
    const order = [2, 0, 1];
    const transported = new api.RootDatum(
      multiply(
        order.map((index) => group.simpleroots[index]),
        change,
      ),
      multiply(
        order.map((index) => group.simplecoroots[index]),
        transpose(integerInverse(change)),
      ),
    );
    const coset = api.spets(transported);
    const parameter = selfDualCycleParameter(api, fixture, form === 'csp');
    const word = repeatedTorusWord(fixture.torus);
    const expected = api.deligneLusztigExpression(group, word, parameter);
    const actual = api.deligneLusztigExpression(
      coset,
      word.map((root) => order.indexOf(root)),
      parameter,
    );
    expect(actual.group).toBe(transported);
    expect(actual.coset).toBe(coset);
    expect(actual.coordinateWeights).toEqual(multiply(expected.coordinateWeights, change));
    expect(actual.torus.F).toEqual(
      multiply(multiply(integerInverse(change), expected.torus.F), change),
    );
    expect(actual.terms).toEqual(expected.terms);
    expect(actual.conditions).toEqual(expected.conditions);
  });
}

it('constructs a rank-twelve scalar degree with one point and no full Green table or field', () => {
  const spies = [
    vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Built a full Green table');
    }),
    vi.spyOn(orbit, 'rationalWeylExpressionPoints').mockImplementation(() => {
      throw new Error('Enumerated a full Weyl orbit');
    }),
    vi.spyOn(field, 'finiteField').mockImplementation(() => {
      throw new Error('Selected a finite field');
    }),
  ];
  try {
    const expression = api.deligneLusztigExpression(
      api.rootdatum('sp', 24),
      Array.from({ length: 11 }, (_, i) => i + 1),
      {
        kind: 'symplectic',
        stratum: 'semisimple-cycles',
        cycles: [],
        selfDualBlocks: [{ rank: 12, element: api.symbolicElement('a', { fieldDegree: 1 }) }],
      },
      1,
    );
    expect(expression.terms).toHaveLength(1);
    expect(
      expression.terms[0].coefficient.valuation +
        expression.terms[0].coefficient.coefficients.length -
        1,
    ).toBe(144);
    expect(spies.every((spy) => spy.mock.calls.length === 0)).toBe(true);
  } finally {
    for (const spy of spies) {
      spy.mockRestore();
    }
  }
});

it('freezes every class-condition expression and snapshots the self-dual ranks', () => {
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  const block = { rank: 2, element: api.symbolicElement('a', { fieldDegree: 2 }) };
  const expression = api.deligneLusztigExpression(api.rootdatum('csp', 8), [1, 2, 3], {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: mu,
    cycles: [],
    selfDualBlocks: [block],
  });
  block.rank = 1;
  expect(expression.parameter).toMatchObject({ selfDualBlocks: [{ rank: 2 }] });
  const frozen = (value: api.EigenvalueExpression): boolean => {
    if (!Object.isFrozen(value)) {
      return false;
    }
    if (value.kind === 'product') {
      return Object.isFrozen(value.factors) && value.factors.every(frozen);
    }
    if (value.kind === 'power' || value.kind === 'frobenius' || value.kind === 'norm') {
      return frozen(value.value);
    }
    return true;
  };
  expect(
    expression.conditions.every((condition) => {
      if ('prime' in condition) {
        return Object.isFrozen(condition);
      }
      return Object.isFrozen(condition) && frozen(condition.left) && frozen(condition.right);
    }),
  ).toBe(true);
});
