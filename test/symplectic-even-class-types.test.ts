import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as data from '../src/unipotent/classical/ClassicalBCData.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  evenClassPolynomialTerms,
  evenSymplecticClassCount,
  evenSymplecticClassPolynomial,
  symmetricClassCounts,
  symmetricSixFixedFlags,
} from './fixtures/EvenSymplecticOracle.ts';
import { evenTraceOrbitPolynomials } from './fixtures/symplectic-even-class-types.ts';
import { polynomialSymplecticPrimaryCounts } from './fixtures/SymplecticPolynomialOracle.ts';
import { verifyEvenSymplecticCatalogs } from './fixtures/verify-symplectic-even-class-types.ts';
import { sp4CycleColumns, sp4CycleTypes } from './fixtures/sp4-two.ts';
import { repeatedTorusWord } from './fixtures/deligne-lusztig-repeated-cycles.ts';

it('checks the published even class-number product independently in small ranks', () => {
  expect(evenSymplecticClassPolynomial(1)).toEqual([1n, 1n]);
  expect(evenSymplecticClassPolynomial(2)).toEqual([3n, 2n, 1n]);
  expect(evenSymplecticClassPolynomial(3)).toEqual([4n, 5n, 2n, 1n]);
  expect(evenSymplecticClassPolynomial(4)).toEqual([7n, 9n, 6n, 2n, 1n]);
  expect(symmetricClassCounts(3)).toEqual({ all: 3n, unipotent: 2n });
  expect(symmetricClassCounts(6)).toEqual({ all: 11n, unipotent: 6n });
  expect(evenSymplecticClassCount(1, 2n)).toBe(symmetricClassCounts(3).all);
  expect(evenSymplecticClassCount(2, 2n)).toBe(symmetricClassCounts(6).all);
  expect(sp4CycleTypes.map(symmetricSixFixedFlags)).toEqual([45n, 9n, 9n, 5n, 1n, 1n]);
});

for (const form of ['sp', 'csp'] as const) {
  for (let rank = 1; rank <= 6; rank++) {
    it(`compares the complete characteristic-two ${form}${2 * rank} count polynomial`, () => {
      const catalog = api.symplecticClassTypes(api.rootdatum(form, 2 * rank), {
        characteristic: 2,
      });
      let count = new api.CyclotomicHalfPolynomial([]);
      for (const info of catalog.classTypes) {
        count = count.add(api.CyclotomicHalfPolynomial.of(info.classMultiplicity));
      }
      expect(count.toCanonical(1)).toEqual(evenClassPolynomialTerms(rank));
      expect(catalog.characteristic).toBe(2);
    });
  }
  for (const q of [2, 4, 8]) {
    it(`specializes every ${form} profile at q=${q} with exact integral multiplicities`, () => {
      for (let rank = 1; rank <= 4; rank++) {
        const catalog = api.symplecticClassTypes(api.rootdatum(form, 2 * rank), {
          characteristic: 2,
        });
        const entries = [...catalog.specialize(q)];
        expect(catalog.classCount(q)).toBe(evenSymplecticClassCount(rank, BigInt(q)));
        expect(entries.every((info) => info.classMultiplicity > 0n)).toBe(true);
        expect(new Set(entries.map((info) => info.name)).size).toBe(entries.length);
        expect(entries.reduce((sum, info) => sum + info.classMultiplicity, 0n)).toBe(
          evenSymplecticClassCount(rank, BigInt(q)),
        );
        expect(entries.every((info) => info.fieldSize === BigInt(q))).toBe(true);
      }
    });
  }
}

for (const fixture of evenTraceOrbitPolynomials) {
  it(`compares exact Artin–Schreier trace-pool coefficients: degree ${fixture.degree}, sign ${fixture.sign}`, () => {
    const catalog = api.symplecticClassTypes(api.rootdatum('sp', 8), { characteristic: 2 });
    expect(
      api.CyclotomicHalfPolynomial.of(catalog.orbitCount(fixture.degree, fixture.sign)).toCanonical(
        1,
      ),
    ).toEqual(fixture.terms);
  });
}

it('checks primitive trace pools by independent quotient-field arithmetic at q=2', () => {
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 12), { characteristic: 2 });
  for (let degree = 1; degree <= 6; degree++) {
    const expected = polynomialSymplecticPrimaryCounts(2, degree, 1);
    expect(catalog.orbitCount(degree, 1).evaluate(2).toBigInt()).toBe(BigInt(expected.positive));
    expect(catalog.orbitCount(degree, -1).evaluate(2).toBigInt()).toBe(BigInt(expected.negative));
  }
});

it('retains the six Sp4(2) rational labels and evaluates their independent flag counts', () => {
  for (const form of ['sp', 'csp'] as const) {
    const catalog = api.symplecticClassTypes(api.rootdatum(form, 4), { characteristic: 2 });
    const unipotent = [...catalog.specialize(2)].filter(
      (info) => info.profile.primary.length === 0,
    );
    expect(unipotent).toHaveLength(6);
    expect(unipotent.map((info) => info.profile.selfDual[0].unipotentLabel).sort()).toEqual(
      [...sp4CycleColumns].sort(),
    );
    for (const [i, label] of sp4CycleColumns.entries()) {
      const info = catalog.classInfo({
        primary: [],
        selfDual: [{ root: 'unique', rank: 2, unipotentLabel: label }],
      });
      expect(info.selfDualClasses[0]).toMatchObject({
        root: 'unique',
        returnDegree: 1,
        similitudePartner: label,
      });
      expect(info.selfDualUnipotentOrbit).toEqual({
        characteristic: 2,
        representatives: [[label]],
      });
      const formula = api.deligneLusztigExpression(catalog.group, [], info.parameter);
      expect(formula.terms).toHaveLength(1);
      expect(formula.terms[0].coefficient.evaluate(2).toBigInt()).toBe(
        symmetricSixFixedFlags(sp4CycleTypes[i]),
      );
      let eigenvalues: Readonly<Record<string, number>> = {};
      if (form === 'csp') {
        eigenvalues = { rho: 0, mu: 0 };
      }
      expect(formula.specialize({ fieldSize: 2, eigenvalues }).value.toBigInt()).toBe(
        symmetricSixFixedFlags(sp4CycleTypes[i]),
      );
      expect(formula.conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
    }
  }
});

it('keeps the unique multiplier square root formal and reuses the existing label selection', () => {
  const mu = api.symbolicElement('m', { fieldDegree: 1 });
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 6), {
    characteristic: 2,
    multiplier: mu,
  });
  const info = catalog.classInfo({
    primary: [{ degree: 1, sign: -1, partition: [1] }],
    selfDual: [{ root: 'unique', rank: 2, unipotentLabel: '22' }],
  });
  expect(catalog.squareRoot.field.degree).toBe(1);
  expect(info.parameter.multiplier).toBe(mu);
  expect(info.parameter.selfDualBlocks).toEqual([
    { rank: 2, element: catalog.squareRoot, unipotentClass: { label: '22', characteristic: 2 } },
  ]);
  expect(info.conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
  expect(
    info.conditions.find((condition) => condition.kind === 'multiplier-square-class'),
  ).toMatchObject({ squareClass: 'square', multiplier: mu, squareRoot: catalog.squareRoot });
  expect(info.parameter.cycles[0].element.constraints).toContainEqual({
    kind: 'norm',
    value: info.parameter.cycles[0].element.expression,
    fromDegree: 2,
    toDegree: 1,
    equals: mu.expression,
  });
  const formula = api.deligneLusztigExpression(
    catalog.group,
    repeatedTorusWord([
      { length: 1, sign: 1 },
      { length: 1, sign: -1 },
      { length: 1, sign: -1 },
    ]),
    info.parameter,
  );
  expect(formula.conditions).toContainEqual({
    kind: 'equal',
    left: { kind: 'power', value: catalog.squareRoot.expression, exponent: 2 },
    right: mu.expression,
  });
  expect(formula.terms.length).toBeGreaterThan(0);
  expect(
    formula.terms.every((term) =>
      term.theta.argument.some((argument) => JSON.stringify(argument).includes('rho')),
    ),
  ).toBe(true);
});

it('keeps pool capacity, genuine torus nonintersection and an existing class separate', () => {
  const catalog = api.symplecticClassTypes(api.rootdatum('sp', 6), { characteristic: 2 });
  const absent = catalog.classInfo({
    primary: [
      { degree: 1, sign: 1, partition: [1] },
      { degree: 1, sign: 1, partition: [1] },
      { degree: 1, sign: -1, partition: [1] },
    ],
    selfDual: [],
  });
  expect(absent.classMultiplicity.evaluate(2).toBigInt()).toBe(0n);
  expect(
    absent.conditions.find(
      (condition) => condition.kind === 'orbit-capacity' && condition.sign === 1,
    ),
  ).toMatchObject({ required: 2 });
  const present = catalog.classInfo({
    primary: [{ degree: 3, sign: -1, partition: [1] }],
    selfDual: [],
  });
  expect(present.classMultiplicity.evaluate(2).toBigInt()).toBe(1n);
  expect(api.deligneLusztigExpression(catalog.group, [], present.parameter).terms).toEqual([]);
});

it('keeps arbitrary-rank metadata and parameters lazy without selecting q or constructing tables', () => {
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
    const large = api.symplecticClassTypes(api.rootdatum('sp', 40), { characteristic: 2 });
    const first = large.classTypes[Symbol.iterator]().next();
    expect(first.done).toBe(false);
    if (first.done === true) {
      throw new Error('The lazy catalog is empty');
    }
    expect(first.value.profile.primary).toHaveLength(20);
    const small = api.symplecticClassTypes(api.rootdatum('csp', 6), { characteristic: 2 });
    for (const info of small.classTypes) {
      expect(Object.isFrozen(info.parameter)).toBe(true);
      expect(Object.isFrozen(info.selfDualClasses)).toBe(true);
    }
    expect(spies.every((spy) => spy.mock.calls.length === 0)).toBe(true);
  } finally {
    spies.forEach((spy) => spy.mockRestore());
  }
});

it('preserves an identity Frobenius and transported defining lattice', () => {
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
  const base = api.symplecticClassTypes(original, { characteristic: 2 });
  const moved = api.symplecticClassTypes(coset, { characteristic: 2 });
  expect(moved.group).toBe(group);
  expect(moved.coset).toBe(coset);
  expect(moved.weightFrame).toEqual(multiply(base.weightFrame, change));
  expect([...moved.classTypes].map((info) => info.name)).toEqual(
    [...base.classTypes].map((info) => info.name),
  );
});

it('rejects incompatible roots, multiplier branches, and fields while preserving the odd default', () => {
  const group = api.rootdatum('csp', 4);
  expect(() =>
    api.symplecticClassTypes(group, { characteristic: 2, multiplierSquareClass: 'nonsquare' }),
  ).toThrow(/square/);
  expect(() =>
    api.symplecticClassTypes(group, { characteristic: 2, multiplier: api.symbolicConstant(-1) }),
  ).toThrow(/characteristic/);
  const catalog = api.symplecticClassTypes(group, { characteristic: 2 });
  for (const q of [1, 3, 5, 6, 9]) {
    expect(() => catalog.specialize(q)).toThrow(RangeError);
  }
  for (const root of ['plus', 'minus', 'exchanged'] as const) {
    expect(() =>
      catalog.classInfo({ primary: [], selfDual: [{ root, rank: 2, unipotentLabel: '22' }] }),
    ).toThrow(/root/);
  }
  expect(() =>
    api
      .symplecticClassTypes(group)
      .classInfo({ primary: [], selfDual: [{ root: 'unique', rank: 2, unipotentLabel: '22' }] }),
  ).toThrow(/root/);
  expect(api.symplecticClassTypes(api.rootdatum('sp', 2)).classCount(3)).toBe(7n);
});

it('replays exact count polynomials and all stored ordinary Green rows through catalog parameters', () => {
  expect(verifyEvenSymplecticCatalogs(api)).toBe(320);
});

it('specializes a formal nontrivial multiplier using its unique base-field square root', () => {
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 2), { characteristic: 2 });
  const info = catalog.classInfo({
    primary: [],
    selfDual: [{ root: 'unique', rank: 1, unipotentLabel: '11' }],
  });
  const formula = api.deligneLusztigExpression(catalog.group, [], info.parameter);
  expect(formula.terms.map((term) => term.coefficient.toString())).toEqual(['q + 1']);
  expect(formula.terms.map((term) => term.theta.argument)).toEqual([
    [catalog.squareRoot.expression, catalog.multiplier.expression],
  ]);
  expect(
    formula
      .specialize({
        fieldSize: 4,
        eigenvalues: { mu: new api.Rational(1, 3), rho: new api.Rational(2, 3) },
      })
      .value.toBigInt(),
  ).toBe(5n);
  expect(() =>
    formula.specialize({
      fieldSize: 4,
      eigenvalues: { mu: new api.Rational(1, 3), rho: new api.Rational(1, 3) },
    }),
  ).toThrow(RangeError);
});
