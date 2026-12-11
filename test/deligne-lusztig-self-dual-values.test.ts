import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { repeatedTorusWord } from './fixtures/deligne-lusztig-repeated-cycles.ts';
import {
  selectedSelfDualBlock,
  selfDualValueExpression,
  selfDualValueOracles,
  verifySelfDualValueOracle,
  verifySelfDualRationalOrbits,
} from './fixtures/verify-deligne-lusztig-self-dual-values.ts';

for (const fixture of selfDualValueOracles) {
  it(`${fixture.form} rank ${fixture.rank}, p=${fixture.characteristic}, return ${fixture.degree}: complete ordinary Green columns`, () => {
    expect(verifySelfDualValueOracle(api, fixture)).toBeGreaterThan(0);
  });
}

it('quotients two fixed regular Sp2 labels by one simultaneous GSp action', () => {
  const blocks = [
    selectedSelfDualBlock(api, 1, 1, '2(11)'),
    selectedSelfDualBlock(api, 1, 1, '2(11)', 0, true),
  ];
  const same = selfDualValueExpression(api, 'csp', blocks, [
    { length: 1, sign: 1 },
    { length: 1, sign: -1 },
  ]);
  const opposite = selfDualValueExpression(
    api,
    'csp',
    [blocks[0], { ...blocks[1], unipotentClass: { label: '2(2)', characteristic: 0 } }],
    [
      { length: 1, sign: 1 },
      { length: 1, sign: -1 },
    ],
  );
  expect(same).toMatchObject({
    selfDualUnipotentOrbit: {
      characteristic: 0,
      representatives: [
        ['2(11)', '2(11)'],
        ['2(2)', '2(2)'],
      ],
    },
  });
  expect(opposite).toMatchObject({
    selfDualUnipotentOrbit: {
      characteristic: 0,
      representatives: [
        ['2(11)', '2(2)'],
        ['2(2)', '2(11)'],
      ],
    },
  });
  expect(same.terms).toEqual(opposite.terms);
});

it('keeps the two rational regular classes over the exchanged return field', () => {
  for (const label of ['2(11)', '2(2)']) {
    const result = selfDualValueExpression(
      api,
      'csp',
      [selectedSelfDualBlock(api, 1, 2, label)],
      [{ length: 2, sign: -1 }],
    );
    expect(result).toMatchObject({
      selfDualUnipotentOrbit: { characteristic: 0, representatives: [[label]] },
    });
    expect(result.terms).toHaveLength(2);
    expect(result.terms.map((term) => term.coefficient.toString())).toEqual(['1', '1']);
  }
});

it('distinguishes higher-rank rational labels with unequal exact Green coefficients', () => {
  const torus = [
    { length: 1, sign: 1 as const },
    { length: 1, sign: 1 as const },
    { length: 1, sign: -1 as const },
  ];
  const fixed = selectedSelfDualBlock(api, 1, 1, '2(11)', 0, true);
  const first = selfDualValueExpression(
    api,
    'csp',
    [selectedSelfDualBlock(api, 2, 1, '22(11)'), fixed],
    torus,
  );
  const second = selfDualValueExpression(
    api,
    'csp',
    [selectedSelfDualBlock(api, 2, 1, '22(2)'), fixed],
    torus,
  );
  expect(first).toMatchObject({
    selfDualUnipotentOrbit: {
      representatives: [
        ['22(11)', '2(11)'],
        ['22(11)', '2(2)'],
      ],
    },
  });
  expect(second).toMatchObject({
    selfDualUnipotentOrbit: {
      representatives: [
        ['22(2)', '2(11)'],
        ['22(2)', '2(2)'],
      ],
    },
  });
  expect(first.terms.map((term) => term.coefficient.toString())).not.toEqual(
    second.terms.map((term) => term.coefficient.toString()),
  );
});

it('retains every simultaneous orbit representative in the installed verifier', () => {
  expect(verifySelfDualRationalOrbits(api)).toBe(12);
});

it('rejects unknown labels, mismatched branches, and direct sums of named rational classes', () => {
  const first = selectedSelfDualBlock(api, 2, 1, '22(11)');
  expect(() =>
    selfDualValueExpression(
      api,
      'sp',
      [{ ...first, unipotentClass: { label: '22', characteristic: 0 } }],
      [],
    ),
  ).toThrow(/exact rational Sp/);
  expect(() =>
    selfDualValueExpression(
      api,
      'csp',
      [first, selectedSelfDualBlock(api, 1, 1, '2', 2, true)],
      [],
    ),
  ).toThrow(/share one characteristic/);
  expect(() => selfDualValueExpression(api, 'csp', [first, first], [])).toThrow(
    /one complete self-dual block/,
  );
  expect(() =>
    selfDualValueExpression(api, 'csp', [selectedSelfDualBlock(api, 1, 2, '2', 2)], []),
  ).toThrow(/odd characteristic/);
});

it('keeps invalid fields, empty intersections, and theta cancellation distinct for named classes', () => {
  const a = selectedSelfDualBlock(api, 1, 2, '2(11)');
  const empty = selfDualValueExpression(
    api,
    'csp',
    [a],
    [
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
    ],
  );
  expect(empty.terms).toEqual([]);
  expect(empty.selfDualUnipotentOrbit?.representatives).toEqual([['2(11)']]);
  expect(
    empty
      .specialize({
        fieldSize: 3,
        eigenvalues: { a: new api.Rational(1, 4), mu: new api.Rational(1, 2) },
      })
      .value.toString(),
  ).toBe('0');
  expect(() =>
    empty.specialize({ fieldSize: 3, eigenvalues: { a: 0, mu: new api.Rational(1, 2) } }),
  ).toThrow(RangeError);
  const matched = selfDualValueExpression(api, 'csp', [a], [{ length: 2, sign: -1 }]);
  expect(
    matched
      .specialize({
        fieldSize: 3,
        eigenvalues: { a: new api.Rational(1, 4), mu: new api.Rational(1, 2) },
      })
      .value.toString(),
  ).toBe('2');
  expect(
    matched
      .specialize({
        fieldSize: 3,
        eigenvalues: { a: new api.Rational(1, 4), mu: new api.Rational(1, 2) },
        character: [1, 0],
      })
      .value.toString(),
  ).toBe('0');
  const even = selfDualValueExpression(
    api,
    'sp',
    [selectedSelfDualBlock(api, 2, 1, '4(2)', 2)],
    [{ length: 2, sign: -1 }],
  );
  expect(() => even.specialize({ fieldSize: 3, eigenvalues: { a: 0 } })).toThrow(
    /defining characteristic/,
  );
});

it('freezes named rational selections and constructs no numerical field for the expression', () => {
  const selected = selectedSelfDualBlock(api, 3, 1, '42(11,2)');
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('Selected a numerical field');
  });
  try {
    const expression = selfDualValueExpression(api, 'csp', [selected], [{ length: 3, sign: -1 }]);
    expect(spy).not.toHaveBeenCalled();
    const parameter = expression.parameter;
    if (parameter.stratum !== 'semisimple-cycles') {
      throw new Error('Expected the cycle parameter');
    }
    expect(Object.isFrozen(parameter.selfDualBlocks?.[0].unipotentClass)).toBe(true);
    expect(Object.isFrozen(expression.selfDualUnipotentOrbit)).toBe(true);
    expect(
      expression.selfDualUnipotentOrbit?.representatives.every((tuple) => Object.isFrozen(tuple)),
    ).toBe(true);
    expect(expression.torus.W.rank).toBe(expression.group.rank);
  } finally {
    spy.mockRestore();
  }
});

for (const form of ['sp', 'csp'] as const) {
  it(`preserves the caller lattice and root frame for named ${form} blocks`, () => {
    const base = selfDualValueExpression(
      api,
      form,
      [
        selectedSelfDualBlock(api, 2, 1, '22(2)'),
        selectedSelfDualBlock(api, 1, 1, '2(2)', 0, true),
      ],
      [
        { length: 1, sign: 1 },
        { length: 1, sign: 1 },
        { length: 1, sign: -1 },
      ],
    );
    const group = base.group;
    const change = identity(group.rank).map((row) => [...row]);
    change[0][1] = 2;
    const order = [2, 0, 1];
    const transported = new api.RootDatum(
      multiply(
        order.map((root) => group.simpleroots[root]),
        change,
      ),
      multiply(
        order.map((root) => group.simplecoroots[root]),
        transpose(integerInverse(change)),
      ),
    );
    const coset = api.spets(transported);
    const word = repeatedTorusWord([
      { length: 1, sign: 1 },
      { length: 1, sign: 1 },
      { length: 1, sign: -1 },
    ]);
    const expression = api.deligneLusztigExpression(
      coset,
      word.map((root) => order.indexOf(root)),
      base.parameter,
    );
    expect(expression.group).toBe(transported);
    expect(expression.coset).toBe(coset);
    expect(expression.terms).toEqual(base.terms);
    expect(expression.conditions).toEqual(base.conditions);
    expect(expression.selfDualUnipotentOrbit).toEqual(base.selfDualUnipotentOrbit);
    expect(expression.coordinateWeights).toEqual(multiply(base.coordinateWeights, change));
  });

  it(`combines named ${form} unipotence with a regular unitary block`, () => {
    const a = api.symbolicElement('a', { fieldDegree: 1 });
    let mu: api.SymbolicElement = api.symbolicConstant(1);
    if (form === 'csp') {
      mu = api.symbolicElement('mu', { fieldDegree: 1 });
    }
    const b = api.symbolicElement('b', { fieldDegree: 2, norm: mu });
    const expression = api.deligneLusztigExpression(
      api.rootdatum(form, 8),
      repeatedTorusWord([
        { length: 1, sign: 1 },
        { length: 1, sign: 1 },
        { length: 1, sign: -1 },
        { length: 1, sign: -1 },
      ]),
      {
        kind: 'symplectic',
        stratum: 'semisimple-cycles',
        multiplier: mu,
        cycles: [{ length: 1, sign: -1, element: b, multiplicity: 2, unipotentPartition: [2] }],
        selfDualBlocks: [
          { rank: 2, element: a, unipotentClass: { label: '22(11)', characteristic: 0 } },
        ],
      },
    );
    const inverse: api.EigenvalueExpression = { kind: 'power', value: b.expression, exponent: -1 };
    let reciprocal: api.EigenvalueExpression = inverse;
    if (form === 'csp') {
      reciprocal = { kind: 'product', factors: [mu.expression, inverse] };
    }
    const expected = [b.expression, reciprocal].flatMap((first) =>
      [b.expression, reciprocal].map((second) => {
        let point = [a.expression, a.expression, first, second];
        if (form === 'csp') {
          point = [...point, mu.expression];
        }
        return point;
      }),
    );
    expect(expression.terms.map((term) => term.theta.argument)).toEqual(expected);
    expect(
      expression.terms.map((term) =>
        api.CyclotomicHalfPolynomial.of(term.coefficient).toCanonical(1),
      ),
    ).toEqual(
      expected.map(() => [
        [0, ['1']],
        [2, ['3']],
      ]),
    );
  });
}
