import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as fields from '../src/unipotent/FiniteField.js';
import * as orbit from '../src/unipotent/class-functions/symbolic/WeylExpressionOrbit.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { polynomialSymplecticCounts } from './fixtures/SymplecticPolynomialOracle.ts';
import {
  oddRegularClassPolynomials,
  verifyOddRegularPolynomial,
  verifyOddRegularExpressions,
} from './fixtures/verify-odd-orthogonal-regular.ts';

for (const coefficients of oddRegularClassPolynomials) {
  const rank = coefficients.length - 1;
  it('matches the exact Fulman–Guralnick count in rank ' + rank, () => {
    verifyOddRegularPolynomial(api, rank);
  });
}

it('compares both SO5 rational branches and actual character values with the torus transports', () => {
  verifyOddRegularExpressions(api);
});

it('matches two reciprocal pairs with connected centralizer once per point in SO5', () => {
  const group = api.rootdatum('so', 5);
  const info = api.oddOrthogonalClassTypes(group).classInfo({
    primary: [
      { degree: 1, sign: -1 },
      { degree: 1, sign: 1 },
    ],
    minusOne: 'absent',
  });
  const formula = api.deligneLusztigExpression(group, [1, 0, 1], info.parameter);
  const x = { kind: 'eigenvalue', name: 'x1', degree: 1 };
  const y = { kind: 'eigenvalue', name: 'x2', degree: 2 };
  const ix = { kind: 'power', value: x, exponent: -1 };
  const iy = { kind: 'power', value: y, exponent: -1 };
  expect(formula.terms.map((term) => term.theta.argument)).toEqual([
    [x, y],
    [x, iy],
    [ix, y],
    [ix, iy],
  ]);
  expect(formula.terms.map((term) => term.coefficient.toString())).toEqual(['1', '1', '1', '1']);
  expect(info.componentGroupOrder).toBe(1n);
  expect(info.centralizerOrderPolynomial.coefficients).toEqual([-1n, 0n, 1n]);

  // At q=5 the order-four pair lies in F5 and the order-six pair has norm one.
  // The second coordinate contributes twice the sum of the primitive sixth roots.
  const x1 = new api.Rational(1, 4);
  const x2 = new api.Rational(1, 6);
  const actual = formula.specialize({ fieldSize: 5, eigenvalues: { x1, x2 }, character: [0, 1] });
  expect(actual.value.equals(2)).toBe(true);
  const splitting = api.rationalSemisimpleClasses(group, api.ss(group, [x1, x2]), 5);
  expect(splitting.classes).toHaveLength(1);
  const mixed = api.mixedClasses(splitting, 0);
  expect(
    api
      .deligneLusztigMixedValue(mixed, formula.torus, 0, { character: [0, 1] })
      .value.equals(actual.value),
  ).toBe(true);
  // The positive two-cycle has the same order q²−1 but different Frobenius.
  expect(api.deligneLusztigExpression(group, [1], info.parameter).terms).toEqual([]);
});

for (const q of [3, 5]) {
  for (const rank of [1, 2, 3, 4]) {
    it(
      'compares each SO' + (2 * rank + 1) + ' trace profile by factoring polynomials over F' + q,
      () => {
        const catalog = api.oddOrthogonalClassTypes(api.rootdatum('so', 2 * rank + 1));
        const entries = [...catalog.specialize(q)];
        expect(new Set(entries.map((entry) => entry.name)).size).toBe(entries.length);
        let total = 0n;
        for (const plane of ['absent', 'split', 'nonsplit'] as const) {
          let degree = rank;
          if (plane !== 'absent') {
            degree--;
          }
          // Remove the forced +1 line and optional -1 plane. Enumerate the
          // remaining squarefree h avoiding ±2 by direct finite-field arithmetic.
          let expected: ReadonlyMap<string, number> = new Map([['|', 1]]);
          if (degree > 0) {
            expected = polynomialSymplecticCounts(q, degree, 1);
          }
          const actual = new Map<string, number>();
          for (const info of entries) {
            if (info.profile.minusOne !== plane) {
              continue;
            }
            const signature = ([1, -1] as const)
              .map((sign) =>
                info.profile.primary
                  .filter((p) => p.sign === sign)
                  .map((p) => p.degree)
                  .sort((a, b) => b - a)
                  .join(','),
              )
              .join('|');
            expect(actual.has(signature)).toBe(false);
            actual.set(signature, Number(info.classMultiplicity));
            total += info.classMultiplicity;
          }
          expect(actual).toEqual(expected);
        }
        expect(catalog.classCount(q)).toBe(total);
      },
    );
  }
}

it('checks centralizer orders on the regular locus by enumerating rational tori independently', () => {
  const group = api.rootdatum('so', 7);
  const exact = api
    .semisimpleClasses(group, 3)
    .classes.filter((c) => c.rationalClass.connectedFrobenius.W.semisimpleRank === 0);
  const entries = [...api.oddOrthogonalClassTypes(group).specialize(3)];
  const orders = entries.flatMap((info) =>
    Array<string>(Number(info.classMultiplicity)).fill(info.centralizerOrderPolynomial.toString()),
  );
  expect(orders.sort()).toEqual(
    exact.map((c) => c.rationalClass.centralizerOrderPolynomial.toString()).sort(),
  );
  expect(orders).toHaveLength(17);
});

it('keeps the unique +1 line and both rational -1 planes in rank one', () => {
  const g = api.rootdatum('so', 3);
  const catalog = api.oddOrthogonalClassTypes(g);
  expect(catalog.classCount(9)).toBe(9n);
  expect([...catalog.specialize(3)]).toHaveLength(3);
  for (const [i, minusOne] of (['split', 'nonsplit'] as const).entries()) {
    const info = catalog.classInfo({ primary: [], minusOne });
    const formula = api.deligneLusztigExpression(g, [[], [0]][i], info.parameter, 1);
    expect(formula.terms.map((t) => t.theta.argument)).toEqual([[{ kind: 'constant', value: -1 }]]);
    expect(
      formula.specialize({ fieldSize: 3, eigenvalues: {}, character: [1] }).value.toString(),
    ).toBe('-2');
    expect(() => formula.specialize({ fieldSize: 4, eigenvalues: {} })).toThrow(/characteristic/);
  }
});

it('round trips every rank-three profile to its signed torus, including unavailable small-field profiles', () => {
  const group = api.rootdatum('so', 7);
  const catalog = api.oddOrthogonalClassTypes(group);
  const tori = api.twistings(group, []);
  for (const info of catalog.classTypes) {
    const matching = tori
      .map((t) => api.deligneLusztigExpression(group, t.twistWord, info.parameter))
      .filter((f) => f.terms.length > 0);
    expect(matching).toHaveLength(1);
    const formula = matching[0];
    expect(formula.conditions[0]).toEqual({ kind: 'characteristic-not', prime: 2 });
    expect(formula.terms.every((t) => t.coefficient.equals(info.componentGroupOrder))).toBe(true);
    expect(new Set(formula.terms.map((t) => JSON.stringify(t.theta.argument))).size).toBe(
      formula.terms.length,
    );
    expect(formula.parameter).toEqual(info.parameter);
    expect(formula.weightFrame).toEqual(catalog.weightFrame);
  }
});

it('separates insufficient trace supply, a missed torus, collisions and character cancellation', () => {
  const group = api.rootdatum('so', 5);
  const catalog = api.oddOrthogonalClassTypes(group);
  const pos = { degree: 1, sign: 1 } as const;
  const info = catalog.classInfo({ primary: [pos, pos], minusOne: 'absent' });
  expect(info.classMultiplicity.toJSON()).toEqual({
    valuation: 0,
    coefficients: ['15/8', '-1', '1/8'],
  });
  expect(info.conditions).toEqual([
    { kind: 'characteristic-not', prime: 2 },
    {
      kind: 'orbit-capacity',
      degree: 1,
      sign: 1,
      required: 2,
      available: catalog.orbitCount(1, 1),
    },
  ]);
  expect(info.classMultiplicity.evaluate(5).toBigInt()).toBe(0n);
  const missed = api.deligneLusztigExpression(group, [0], info.parameter);
  expect(missed.terms).toEqual([]);
  for (const x2 of [0, new api.Rational(1, 2), new api.Rational(1, 6), new api.Rational(5, 6)]) {
    expect(() =>
      missed.specialize({ fieldSize: 7, eigenvalues: { x1: new api.Rational(1, 6), x2 } }),
    ).toThrow(/regularity/);
  }
  const mixed = catalog.classInfo({ primary: [{ degree: 1, sign: -1 }], minusOne: 'split' });
  const formula = api.deligneLusztigExpression(group, [0], mixed.parameter);
  expect(formula.terms).toHaveLength(2);
  const result = formula.specialize({
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 4) },
    character: [1, 0],
  });
  expect(result.value.toString()).toBe('0');
  expect(result.terms).toHaveLength(2);
});

it('uses a lazy catalog and degree-d return norms without enumerating Weyl elements or choosing q', () => {
  const spies = [vi.spyOn(fields, 'finiteField'), vi.spyOn(orbit, 'rationalWeylExpressionPoints')];
  try {
    const group = api.rootdatum('so', 41);
    const catalog = api.oddOrthogonalClassTypes(group);
    expect(catalog.classTypes[Symbol.iterator]().next().done).toBe(false);
    const info = catalog.classInfo({ primary: [{ degree: 20, sign: -1 }], minusOne: 'absent' });
    const word = Array.from({ length: 20 }, (_, i) => i);
    expect(info.traceOrbits[0].degree).toBe(20);
    expect(info.parameter.cycles[0].element.constraints[0]).toMatchObject({
      kind: 'norm',
      fromDegree: 40,
      toDegree: 20,
      equals: { kind: 'constant', value: 1 },
    });
    const formula = api.deligneLusztigExpression(group, word, info.parameter, 40);
    expect(formula.terms).toHaveLength(40);
    expect(formula.conditions).toHaveLength(401);
    expect(() => api.deligneLusztigExpression(group, word, info.parameter, 39)).toThrow(
      /maximumTerms/,
    );
    expect(spies.every((s) => s.mock.calls.length === 0)).toBe(true);
  } finally {
    for (const spy of spies) {
      spy.mockRestore();
    }
  }
});

it('retains the original paired-root frame through a basis change and explicit identity coset', () => {
  const g = api.rootdatum('so', 7);
  const change = identity(3).map((r) => [...r]);
  change[1][0] = 2;
  const order = [2, 0, 1];
  const w = new api.RootDatum(
    multiply(
      order.map((i) => g.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => g.simplecoroots[i]),
      transpose(integerInverse(change)),
    ),
  );
  const coset = api.spets(w);
  const catalog = api.oddOrthogonalClassTypes(coset);
  expect(catalog.weightFrame).toEqual(change);
  const info = catalog.classInfo({ primary: [{ degree: 2, sign: -1 }], minusOne: 'split' });
  const expression = api.deligneLusztigExpression(coset, [1, 2], info.parameter);
  expect(expression.group).toBe(w);
  expect(expression.coset).toBe(coset);
  expect(expression.coordinateWeights).toEqual([change[0], change[2]]);
  expect(expression.terms).toHaveLength(4);
  expect(expression.terms[0].coefficient.toString()).toBe('2');
  expect(
    [...api.oddOrthogonalClassTypes(api.rootdatum('pso', 7)).classTypes].map((i) => i.name),
  ).toEqual([...catalog.classTypes].map((i) => i.name));
});

it('rejects incompatible lattices, characteristics, profiles and nonregular inputs', () => {
  for (const g of [
    api.rootdatum('so', 6),
    api.rootdatum('sp', 6),
    api.rootdatum('spin', 5),
    api.rootdatum('sl', 2),
    api.rootdatum('csp', 4),
  ]) {
    expect(() => api.oddOrthogonalClassTypes(g)).toThrow(RangeError);
  }
  const g = api.rootdatum('so', 5);
  const cat = api.oddOrthogonalClassTypes(g);
  for (const q of [1, 2, 4, 6]) {
    expect(() => cat.specialize(q)).toThrow(RangeError);
  }
  expect(() => cat.classInfo({ primary: [], minusOne: 'split' })).toThrow(/rank/);
  expect(() => cat.classInfo({ primary: [{ degree: 0, sign: 1 }], minusOne: 'absent' })).toThrow(
    RangeError,
  );
  const primary = [{ degree: 1, sign: 1 }] as const;
  const info = cat.classInfo({ primary, minusOne: 'split' });
  for (const v of [1, -1] as const) {
    const cycles = [{ length: 1, sign: 1, element: api.symbolicConstant(v) }] as const;
    expect(() => api.deligneLusztigExpression(g, [], { ...info.parameter, cycles })).toThrow(
      /collision/,
    );
  }
  const repeated = { ...info.parameter.cycles[0], multiplicity: 2 };
  expect(() =>
    api.deligneLusztigExpression(g, [], { ...info.parameter, cycles: [repeated] }),
  ).toThrow(/regular/);
});
