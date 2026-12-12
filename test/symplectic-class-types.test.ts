import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import * as data from '../src/unipotent/classical/ClassicalBCData.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  polynomialSymplecticClassCount,
  polynomialSymplecticCounts,
  polynomialSymplecticPrimaryCounts,
} from './fixtures/SymplecticPolynomialOracle.ts';
import {
  symplecticCatalogCounts,
  traceOrbitPolynomials,
} from './fixtures/symplectic-class-types.ts';
import { verifySymplecticCatalogs } from './fixtures/verify-symplectic-class-types.ts';
import { repeatedTorusWord } from './fixtures/deligne-lusztig-repeated-cycles.ts';

it('reproduces the fixed-multiplier reference counts with an independent polynomial oracle', () => {
  for (const test of symplecticCatalogCounts) {
    expect(polynomialSymplecticClassCount(test.q, test.rank, test.mu, test.form === 'csp')).toBe(
      test.count,
    );
  }
});

for (const test of symplecticCatalogCounts) {
  it(`counts every ${test.form}${2 * test.rank} class, q=${test.q}, ${test.branch} multiplier`, () => {
    const catalog = api.symplecticClassTypes(api.rootdatum(test.form, 2 * test.rank), {
      multiplierSquareClass: test.branch,
    });
    expect(catalog.classCount(test.q)).toBe(test.count);
    const entries = [...catalog.specialize(test.q)];
    expect(entries.reduce((sum, entry) => sum + entry.classMultiplicity, 0n)).toBe(test.count);
    expect(entries.every((entry) => entry.classMultiplicity > 0n)).toBe(true);
    expect(new Set(entries.map((entry) => entry.name)).size).toBe(entries.length);
  });
}

for (const oracle of traceOrbitPolynomials) {
  it(`compares the exact ${oracle.branch} trace pool degree ${oracle.degree}, sign ${oracle.sign}`, () => {
    const catalog = api.symplecticClassTypes(api.rootdatum('csp', 8), {
      multiplierSquareClass: oracle.branch,
    });
    expect(
      api.CyclotomicHalfPolynomial.of(catalog.orbitCount(oracle.degree, oracle.sign)).toCanonical(
        1,
      ),
    ).toEqual(oracle.terms);
  });
}

for (const q of [3, 5, 7]) {
  for (const branch of ['square', 'nonsquare'] as const) {
    it(`checks primitive trace pools by quotient-field arithmetic: q=${q}, ${branch}`, () => {
      let multiplier = 1;
      if (branch === 'nonsquare') {
        multiplier = 2;
      }
      // 2 is square at q=7; 3 is the chosen nonsquare there.
      if (q === 7 && branch === 'nonsquare') {
        multiplier = 3;
      }
      const catalog = api.symplecticClassTypes(api.rootdatum('csp', 8), {
        multiplierSquareClass: branch,
      });
      for (let degree = 1; degree <= 4; degree++) {
        const expected = polynomialSymplecticPrimaryCounts(q, degree, multiplier);
        expect(catalog.orbitCount(degree, 1).evaluate(q).toBigInt()).toBe(
          BigInt(expected.positive),
        );
        expect(catalog.orbitCount(degree, -1).evaluate(q).toBigInt()).toBe(
          BigInt(expected.negative),
        );
      }
    });
  }
}

it('divides only permutations of identical primary decorations and records capacity conditions', () => {
  const catalog = api.symplecticClassTypes(api.rootdatum('sp', 4));
  const info = catalog.classInfo({
    primary: [
      { degree: 1, sign: 1, partition: [1] },
      { degree: 1, sign: 1, partition: [1] },
    ],
    selfDual: [],
  });
  expect(info.classMultiplicity.toJSON()).toEqual({
    coefficients: ['15/8', '-1', '1/8'],
    valuation: 0,
  });
  expect(info.conditions.find((condition) => condition.kind === 'orbit-capacity')).toMatchObject({
    kind: 'orbit-capacity',
    degree: 1,
    sign: 1,
    required: 2,
  });
  expect(info.classMultiplicity.evaluate(3).toBigInt()).toBe(0n);
  expect(info.classMultiplicity.evaluate(5).toBigInt()).toBe(0n);
  expect(info.classMultiplicity.evaluate(7).toBigInt()).toBe(1n);
  expect(info.traceOrbits).toHaveLength(2);
  expect(info.traceOrbits[0].terms).toHaveLength(2);
  expect(info.parameter.cycles.map((cycle) => cycle.element.expression)).toEqual([
    { kind: 'eigenvalue', name: 'x1', degree: 1 },
    { kind: 'eigenvalue', name: 'x2', degree: 1 },
  ]);
  const different = api.symplecticClassTypes(api.rootdatum('sp', 6)).classInfo({
    primary: [
      { degree: 1, sign: 1, partition: [2] },
      { degree: 1, sign: 1, partition: [1] },
    ],
    selfDual: [],
  });
  expect(different.classMultiplicity.toJSON()).toEqual({
    coefficients: ['15/4', '-2', '1/4'],
    valuation: 0,
  });
});

it('reserves multiplier names when assigning split and unitary primary variables', () => {
  const multiplier = api.symbolicElement('x1', { fieldDegree: 1 });
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 6), { multiplier });
  const { parameter } = catalog.classInfo({
    primary: [
      { degree: 1, sign: 1, partition: [1, 1] },
      { degree: 1, sign: -1, partition: [1] },
    ],
    selfDual: [],
  });

  expect(parameter.cycles.map((cycle) => cycle.element.expression)).toEqual([
    { kind: 'eigenvalue', name: 'x2', degree: 1 },
    { kind: 'eigenvalue', name: 'x3', degree: 2 },
  ]);
  expect(parameter.cycles[1].element.constraints).toEqual([
    {
      kind: 'norm',
      value: parameter.cycles[1].element.expression,
      fromDegree: 2,
      toDegree: 1,
      equals: multiplier.expression,
    },
  ]);
});

it('preserves the two simultaneous GSp rational orbits on a pair of regular Sp2 blocks', () => {
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 4));
  const entries = [...catalog.classTypes].filter(
    (entry) =>
      entry.profile.primary.length === 0 &&
      entry.profile.selfDual.length === 2 &&
      entry.profile.selfDual.every(
        (block) => block.rank === 1 && block.unipotentLabel.startsWith('2('),
      ),
  );
  expect(entries).toHaveLength(2);
  expect(entries.map((entry) => entry.selfDualUnipotentOrbit?.representatives)).toEqual([
    [
      ['2(11)', '2(11)'],
      ['2(2)', '2(2)'],
    ],
    [
      ['2(11)', '2(2)'],
      ['2(2)', '2(11)'],
    ],
  ]);
  expect(entries.every((entry) => entry.classMultiplicity.equals(1))).toBe(true);
  for (const entry of entries) {
    const expression = api.deligneLusztigExpression(catalog.group, [], entry.parameter);
    expect(expression.selfDualUnipotentOrbit).toEqual(entry.selfDualUnipotentOrbit);
  }
});

it('retains both regular rational labels on an exchanged self-dual return factor', () => {
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 4), {
    multiplierSquareClass: 'nonsquare',
  });
  const entries = [...catalog.classTypes].filter(
    (entry) =>
      entry.profile.primary.length === 0 &&
      entry.profile.selfDual[0]?.unipotentLabel.startsWith('2('),
  );
  expect(entries).toHaveLength(2);
  for (const entry of entries) {
    expect(entry.profile.selfDual[0]).toMatchObject({ root: 'exchanged', rank: 1 });
    const expression = api.deligneLusztigExpression(
      catalog.group,
      repeatedTorusWord([{ length: 2, sign: -1 }]),
      entry.parameter,
    );
    expect(expression.terms.map((term) => term.coefficient.toString())).toEqual(['1', '1']);
  }
});

it('agrees with independent regular class polynomials while retaining mixed primary partitions', () => {
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 6), {
    multiplierSquareClass: 'nonsquare',
  });
  const actual = new Map<string, bigint>();
  for (const entry of catalog.specialize(3)) {
    if (
      entry.profile.selfDual.length !== 0 ||
      !entry.profile.primary.every((p) => p.partition.length === 1 && p.partition[0] === 1)
    ) {
      continue;
    }
    const positive = entry.profile.primary
      .filter((p) => p.sign === 1)
      .map((p) => p.degree)
      .sort((a, b) => b - a);
    const negative = entry.profile.primary
      .filter((p) => p.sign === -1)
      .map((p) => p.degree)
      .sort((a, b) => b - a);
    actual.set(positive.join(',') + '|' + negative.join(','), entry.classMultiplicity);
  }
  expect(actual).toEqual(
    new Map([...polynomialSymplecticCounts(3, 3, 2)].map(([key, n]) => [key, BigInt(n)])),
  );
  const mixed = catalog.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [2, 1] }],
    selfDual: [],
  });
  const expression = api.deligneLusztigExpression(
    catalog.group,
    repeatedTorusWord([
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
    ]),
    mixed.parameter,
  );
  expect(expression.parameter).toMatchObject({
    cycles: [{ unipotentPartition: [2, 1], multiplicity: 3, length: 1, sign: -1 }],
  });
  expect(expression.terms).toHaveLength(8);
});

it('keeps construction and arbitrary-rank prefixes lazy, with no finite field or Green data', () => {
  const spies = [
    vi.spyOn(field, 'finiteField').mockImplementation(() => {
      throw new Error('A field was chosen');
    }),
    vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('A Green matrix was built');
    }),
    vi.spyOn(data, 'classicalBCFamilyData').mockImplementation(() => {
      throw new Error('Value data was built');
    }),
  ];
  try {
    const large = api.symplecticClassTypes(api.rootdatum('sp', 40));
    const first = large.classTypes[Symbol.iterator]().next();
    expect(first.done).toBe(false);
    if (first.done === true) {
      throw new Error('The lazy catalog is empty');
    }
    expect(first.value.profile.primary).toHaveLength(20);
    const small = api.symplecticClassTypes(api.rootdatum('csp', 6));
    for (const entry of small.classTypes) {
      expect(entry.parameter.kind).toBe('symplectic');
      expect(Object.isFrozen(entry.profile.primary)).toBe(true);
      expect(Object.isFrozen(entry.parameter)).toBe(true);
    }
    expect(spies.every((spy) => spy.mock.calls.length === 0)).toBe(true);
  } finally {
    spies.forEach((spy) => spy.mockRestore());
  }
});

it('preserves the paired lattice, identity coset and class ordering after root-frame transport', () => {
  const original = api.rootdatum('csp', 6);
  const change = identity(original.rank).map((row) => [...row]);
  change[0][1] = 2;
  const order = [2, 0, 1];
  const group = new api.RootDatum(
    multiply(
      order.map((i) => original.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => original.simplecoroots[i]),
      transpose(integerInverse(change)),
    ),
  );
  const coset = api.spets(group);
  const base = api.symplecticClassTypes(original);
  const moved = api.symplecticClassTypes(coset);
  expect(moved.group).toBe(group);
  expect(moved.coset).toBe(coset);
  expect(moved.weightFrame).toEqual(multiply(base.weightFrame, change));
  expect([...moved.classTypes].map((entry) => entry.name)).toEqual(
    [...base.classTypes].map((entry) => entry.name),
  );
});

it('rejects unsupported lattices, even fields, invalid dimensions and multiplier branches', () => {
  expect(() => api.symplecticClassTypes(api.rootdatum('psp', 4))).toThrow(/Sp or GSp lattice/);
  expect(() =>
    api.symplecticClassTypes(api.rootdatum('sp', 4), { multiplierSquareClass: 'nonsquare' }),
  ).toThrow(/multiplier one/);
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 6));
  for (const q of [1, 2, 4, 6]) {
    expect(() => [...catalog.specialize(q)]).toThrow(RangeError);
  }
  expect(() =>
    catalog.classInfo({ primary: [{ degree: 2, sign: 1, partition: [1] }], selfDual: [] }),
  ).toThrow(/rank/);
  expect(() => catalog.orbitCount(0, 1)).toThrow(RangeError);
});

for (const [q, rank] of [
  [3, 4],
  [3, 5],
  [5, 4],
] as const) {
  for (const branch of ['square', 'nonsquare'] as const) {
    it(`checks complete higher-rank GSp primary counts: q=${q}, rank=${rank}, ${branch}`, () => {
      let mu = 1;
      if (branch === 'nonsquare') {
        mu = 2;
      }
      const expected = polynomialSymplecticClassCount(q, rank, mu, true);
      const catalog = api.symplecticClassTypes(api.rootdatum('csp', 2 * rank), {
        multiplierSquareClass: branch,
      });
      expect(catalog.classCount(q)).toBe(expected);
    });
  }
}

it('keeps an existing class separate from a genuinely empty torus intersection', () => {
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 6), {
    multiplierSquareClass: 'nonsquare',
  });
  const info = catalog.classInfo({
    primary: [{ degree: 3, sign: -1, partition: [1] }],
    selfDual: [],
  });
  expect(info.classMultiplicity.evaluate(3).toBigInt()).toBe(4n);
  expect(api.deligneLusztigExpression(catalog.group, [], info.parameter).terms).toEqual([]);
});

it('snapshots primary input and exposes exact self-dual partitions without parsing labels', () => {
  const primary = [{ degree: 1, sign: -1 as const, partition: [2, 1] }];
  const catalog = api.symplecticClassTypes(api.rootdatum('sp', 6));
  const info = catalog.classInfo({ primary, selfDual: [] });
  primary[0].partition[0] = 3;
  expect(info.profile.primary[0].partition).toEqual([2, 1]);
  expect(info.parameter).toBe(info.parameter);
  expect(Object.isFrozen(info.traceOrbits[0].terms)).toBe(true);
  expect(Object.isFrozen(info.conditions)).toBe(true);
  const selected = api.symplecticClassTypes(api.rootdatum('csp', 6)).classInfo({
    primary: [],
    selfDual: [
      { root: 'plus', rank: 2, unipotentLabel: '22(2)' },
      { root: 'minus', rank: 1, unipotentLabel: '2(2)' },
    ],
  });
  expect(selected.selfDualClasses.map((block) => block.partition)).toEqual([[2, 2], [2]]);
  expect(
    selected.selfDualClasses.every(
      (block) => block.returnDegree === 1 && Number.isSafeInteger(block.componentRepresentative),
    ),
  ).toBe(true);
  expect(selected.selfDualUnipotentOrbit?.representatives).toEqual([
    ['22(2)', '2(11)'],
    ['22(2)', '2(2)'],
  ]);
});

it('checks known constant multipliers and rejects invalid ranks before loading class metadata', () => {
  const G = api.rootdatum('csp', 6);
  const square = api.symplecticClassTypes(G, { multiplier: api.symbolicConstant(-1) });
  expect(square.classCount(5)).toBe(257n);
  expect(() => square.specialize(3)).toThrow(/square class/);
  const nonsquare = api.symplecticClassTypes(G, {
    multiplier: api.symbolicConstant(-1),
    multiplierSquareClass: 'nonsquare',
  });
  expect(nonsquare.classCount(3)).toBe(45n);
  expect(() => nonsquare.specialize(5)).toThrow(/square class/);
  expect(() =>
    api.symplecticClassTypes(G, {
      multiplier: api.symbolicConstant(1),
      multiplierSquareClass: 'nonsquare',
    }),
  ).toThrow(/one is square/);
  expect(() =>
    square.classInfo({
      primary: [],
      selfDual: [{ root: 'plus', rank: Number.MAX_SAFE_INTEGER, unipotentLabel: '2' }],
    }),
  ).toThrow(/rank/);
  expect(() =>
    nonsquare.classInfo({
      primary: [],
      selfDual: [{ root: 'exchanged', rank: 2, unipotentLabel: '22' }],
    }),
  ).toThrow(/rank/);
  expect(() =>
    square.classInfo({
      primary: [],
      selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel: '2' }],
    }),
  ).toThrow(/square class/);
});

it('shares every exact count and coefficient assertion with the installed verifier', () => {
  expect(verifySymplecticCatalogs(api)).toBe(19);
});
