import { it, expect, vi } from 'vitest';
import * as api from '../src/index.js';
import * as fields from '../src/unipotent/FiniteField.js';
import { polynomialSymplecticCounts } from './fixtures/SymplecticPolynomialOracle.ts';
import { identity, multiply, integerInverse, transpose } from '../src/algebra/Matrix.js';
import {
  evenRegularPolynomials,
  verifyEvenRegularCounts,
  verifyEvenRegularLabels,
} from './fixtures/verify-even-orthogonal-regular.ts';

for (const [index] of evenRegularPolynomials.entries()) {
  const rank = index + 1;
  it('matches both exact even SO class-count polynomials in rank ' + rank, () => {
    verifyEvenRegularCounts(api, rank);
  });
}

it('resolves the two SO orientations on split and nonsplit two-cycles', () => {
  verifyEvenRegularLabels(api);
});

for (const group of [
  api.rootdatum('so', 4),
  api.rootdatum('so-', 4),
  api.rootdatum('so', 6),
  api.rootdatum('so-', 6),
]) {
  const catalog = api.evenOrthogonalClassTypes(group);
  const { rank, form } = catalog;
  it(
    'recovers the actual regular centralizers by Smith-lattice enumeration in ' +
      form +
      ' rank ' +
      rank,
    () => {
      const exact = api
        .semisimpleClasses(group, 3)
        .classes.filter((c) => c.rationalClass.connectedFrobenius.W.semisimpleRank === 0);
      const profiles = [...catalog.specialize(3)];
      expect(catalog.classCount(3)).toBe(BigInt(exact.length));
      const orders = profiles.flatMap((info) =>
        Array<string>(Number(info.classMultiplicity)).fill(
          info.centralizerOrderPolynomial.toString(),
        ),
      );
      expect(orders.sort()).toEqual(
        exact.map((c) => c.rationalClass.centralizerOrderPolynomial.toString()).sort(),
      );
      const tori = api.twistings(group, []);
      for (const info of catalog.classTypes) {
        expect(catalog.classInfo(info.profile).name).toBe(info.name);
        const nonempty = tori
          .map((t) => api.deligneLusztigExpression(group, t.twistWord, info.parameter))
          .filter((f) => f.terms.length > 0);
        expect(nonempty).toHaveLength(1);
        const [formula] = nonempty;
        expect(formula.terms.every((t) => t.coefficient.equals(info.componentGroupOrder))).toBe(
          true,
        );
        expect(formula.parameter).toEqual(info.parameter);
      }
    },
  );
}

it('recovers both SO labels for each squarefree degree-four trace polynomial away from ±2', () => {
  // Factor h over a prime field and apply Euler's criterion separately
  // in each residue field. Count one class per orientation of each h.
  for (const q of [3, 5]) {
    const expected = polynomialSymplecticCounts(q, 4, 1);
    const actual = new Map<string, number>();
    for (const group of [api.rootdatum('so', 8), api.rootdatum('so-', 8)]) {
      const catalog = api.evenOrthogonalClassTypes(group);
      const families = new Map<string, string[]>();
      for (const info of catalog.specialize(q)) {
        const { primary, plusOne, minusOne, orientation } = info.profile;
        if (plusOne !== 'absent' || minusOne !== 'absent') {
          continue;
        }
        const signs = primary.map((p) => p.sign);
        let formSign = 1;
        if (catalog.form === 'nonsplit') {
          formSign = -1;
        }
        expect(signs.reduce<number>((s, t) => s * t, 1)).toBe(formSign);
        const signature = ([1, -1] as const)
          .map((sign) =>
            primary
              .filter((p) => p.sign === sign)
              .map((p) => p.degree)
              .sort((a, b) => b - a)
              .join(','),
          )
          .join('|');
        expect(info.classMultiplicity).toBe(BigInt(expected.get(signature) ?? 0));
        const members = families.get(info.orthogonalName) ?? [];
        members.push(orientation);
        families.set(info.orthogonalName, members);
        if (orientation === 'even') {
          expect(actual.has(signature)).toBe(false);
          actual.set(signature, Number(info.classMultiplicity));
        }
      }
      for (const labels of families.values()) {
        expect(labels).toEqual(['even', 'odd']);
      }
    }
    expect(actual).toEqual(expected);
  }
});

it('evaluates rank-one tori with separate inverse labels and unique scalar classes', () => {
  for (const group of [api.rootdatum('gl', 1), api.rootdatum('u', 1)]) {
    const catalog = api.evenOrthogonalClassTypes(group);
    let order = 4;
    if (catalog.form === 'nonsplit') {
      order = 6;
    }
    const entries = [...catalog.specialize(5)];
    expect(entries.map((info) => info.profile.orientation)).toEqual([
      'even',
      'odd',
      'unique',
      'unique',
    ]);
    for (const info of entries) {
      const formula = api.deligneLusztigExpression(group, [], info.parameter);
      const result = formula.specialize({
        fieldSize: 5,
        eigenvalues: { x1: new api.Rational(1, order) },
        character: [1],
      });
      expect(result.terms).toHaveLength(1);
      if (info.profile.orientation === 'even') {
        expect(result.value.equals(api.CyclotomicNumber.rootOfUnity(order))).toBe(true);
      } else if (info.profile.orientation === 'odd') {
        expect(result.value.equals(api.CyclotomicNumber.rootOfUnity(order, -1))).toBe(true);
      } else {
        let scalar = 1;
        if (info.profile.plusOne === 'absent') {
          scalar = -1;
        }
        expect(result.value.equals(scalar)).toBe(true);
      }
    }
  }
});

it('distinguishes Witt forms from orientation and counts the simultaneous plane flip once', () => {
  const split = api.rootdatum('so', 4);
  const classes = api.evenOrthogonalClassTypes(split);
  const planes = {
    primary: [],
    plusOne: 'split',
    minusOne: 'split',
    orientation: 'unique',
  } as const;
  const info = classes.classInfo(planes);
  expect(info.componentGroupOrder).toBe(2n);
  expect(info.centralizerOrderPolynomial.coefficients).toEqual([2n, -4n, 2n]);
  const forward = api.deligneLusztigExpression(split, [], info.parameter);
  const one = api.symbolicConstant(1).expression;
  const minus = api.symbolicConstant(-1).expression;
  expect(forward.terms.map((t) => t.theta.argument)).toEqual([
    [one, minus],
    [minus, one],
  ]);
  expect(forward.terms.map((t) => t.coefficient.toString())).toEqual(['2', '2']);
  const other = classes.classInfo({ ...planes, plusOne: 'nonsplit', minusOne: 'nonsplit' });
  expect(other.orthogonalName).not.toBe(info.orthogonalName);
  expect(other.centralizerOrderPolynomial.coefficients).toEqual([2n, 4n, 2n]);
  expect(api.deligneLusztigExpression(split, [], other.parameter).terms).toHaveLength(0);
  expect(api.deligneLusztigExpression(split, [0, 1], other.parameter).terms).toHaveLength(2);
  const twist = api.rootdatum('so-', 4);
  const twisted = api.evenOrthogonalClassTypes(twist);
  for (const [i, profile] of [
    { ...planes, plusOne: 'nonsplit' as const },
    { ...planes, minusOne: 'nonsplit' as const },
  ].entries()) {
    const pair = twisted.classInfo(profile);
    expect(pair.centralizerOrderPolynomial.coefficients).toEqual([-2n, 0n, 2n]);
    const match = api.deligneLusztigExpression(twist, [], pair.parameter);
    expect(match.terms.map((t) => t.theta.argument)).toEqual(
      [
        [one, minus],
        [minus, one],
      ].slice(i, i + 1),
    );
    expect(match.terms[0].coefficient.equals(2)).toBe(true);
  }
});

it('allows either self-dual plane alone, removing the orientation distinction', () => {
  const group = api.rootdatum('so-', 4);
  const catalog = api.evenOrthogonalClassTypes(group);
  const plus = {
    primary: [{ degree: 1, sign: 1 }],
    plusOne: 'nonsplit',
    minusOne: 'absent',
    orientation: 'unique',
  } as const;
  const minus = { ...plus, plusOne: 'absent', minusOne: 'nonsplit' } as const;
  for (const [i, profile] of [plus, minus].entries()) {
    const info = catalog.classInfo(profile);
    expect(info.componentGroupOrder).toBe(1n);
    expect(info.classMultiplicity.evaluate(3).toString()).toBe('0');
    expect(info.classMultiplicity.evaluate(5).toString()).toBe('1');
    const f = api.deligneLusztigExpression(group, [], info.parameter);
    expect(f.terms).toHaveLength(2);
    const exact = f.specialize({
      fieldSize: 5,
      eigenvalues: { x1: new api.Rational(1, 4) },
      character: [1, 0],
    });
    expect(exact.value.equals(2 - 4 * i)).toBe(true);
  }
});

it('keeps orientation when assigning two distinct linear trace factors to identical cycles', () => {
  const group = api.rootdatum('so', 4);
  const catalog = api.evenOrthogonalClassTypes(group);
  const primary = [
    { degree: 1, sign: 1 },
    { degree: 1, sign: 1 },
  ] as const;
  const info = catalog.classInfo({
    primary,
    plusOne: 'absent',
    minusOne: 'absent',
    orientation: 'even',
  });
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
  const x = info.parameter.cycles[0].element.expression;
  const y = info.parameter.cycles[1].element.expression;
  const ix = { kind: 'power', value: x, exponent: -1 };
  const iy = { kind: 'power', value: y, exponent: -1 };
  const f = api.deligneLusztigExpression(group, [], info.parameter, 4);
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [x, y],
    [ix, iy],
    [y, x],
    [iy, ix],
  ]);
  expect(() => api.deligneLusztigExpression(group, [], info.parameter, 3)).toThrow(/maximumTerms/);
  const missed = api.deligneLusztigExpression(group, [0], info.parameter);
  expect(missed.terms).toEqual([]);
  expect(() =>
    missed.specialize({
      fieldSize: 5,
      eigenvalues: { x1: new api.Rational(1, 4), x2: new api.Rational(3, 4) },
    }),
  ).toThrow(/regularity/);
  const chosen = {
    fieldSize: 7,
    eigenvalues: { x1: new api.Rational(1, 6), x2: new api.Rational(1, 3) },
    character: [1, 1],
  };
  expect(f.specialize(chosen).value.equals(-4)).toBe(true);
  const opposite = api.deligneLusztigExpression(group, [], {
    ...info.parameter,
    orientation: 'odd',
  });
  expect(opposite.specialize(chosen).value.equals(2)).toBe(true);
});

it('matches actual negative-cycle phases against finite-field torus intersections', () => {
  // A degree-three trace in a negative cycle has x^(3^3) = x^-1.
  // The two orientations are represented by inverting just one coordinate.
  const group = api.rootdatum('so-', 6);
  const catalog = api.evenOrthogonalClassTypes(group);
  const x = new api.Rational(1, 28);
  const profile = {
    primary: [{ degree: 3, sign: -1 }],
    plusOne: 'absent',
    minusOne: 'absent',
  } as const;
  for (const orientation of ['even', 'odd'] as const) {
    let first = x;
    if (orientation === 'odd') {
      first = x.neg();
    }
    const point = api.ss(group.W, [first, x.mul(3), x.mul(9)]);
    const splitting = api.rationalSemisimpleClasses(group, point, 3);
    const mixed = api.mixedClasses(splitting, 0);
    const info = catalog.classInfo({ ...profile, orientation });
    for (const word of [
      [0, 2],
      [1, 2],
      [2, 0],
      [2, 1],
    ]) {
      const formula = api.deligneLusztigExpression(group, word, info.parameter);
      expect(formula.terms).toHaveLength(3);
      for (const k of [1, 2]) {
        const actual = formula.specialize({ fieldSize: 3, eigenvalues: { x1: x }, character: [k] });
        const ref = api.deligneLusztigMixedValue(mixed, formula.torus, 0, { character: [k, 0, 0] });
        expect(actual.value.equals(ref.value)).toBe(true);
      }
    }
  }
});

it('identifies the vector frame in D4 after reordering its arms and changing lattice basis', () => {
  const original = api.rootdatum('so', 8);
  const order = [3, 0, 2, 1];
  const basis = identity(4);
  basis[1][0] = 2;
  const g = new api.RootDatum(
    multiply(
      order.map((i) => original.simpleroots[i]),
      basis,
    ),
    multiply(
      order.map((i) => original.simplecoroots[i]),
      transpose(integerInverse(basis)),
    ),
  );
  const group = api.spets(g, [0, 3, 2, 1]);
  const catalog = api.evenOrthogonalClassTypes(group);
  expect(catalog.form).toBe('nonsplit');
  expect(catalog.weightFrame).toEqual(basis);
  const info = catalog.classInfo({
    primary: [{ degree: 4, sign: -1 }],
    plusOne: 'absent',
    minusOne: 'absent',
    orientation: 'even',
  });
  const formula = api.deligneLusztigExpression(group, [3, 2, 0], info.parameter);
  expect(formula.coset).toBe(group);
  expect(formula.coordinateWeights).toEqual([basis[0]]);
  expect(formula.terms).toHaveLength(4);
});

it('constructs large signed-cycle records lazily and preserves intermediate norms', () => {
  const spy = vi.spyOn(fields, 'finiteField');
  try {
    const g = api.rootdatum('so-', 32);
    const catalog = api.evenOrthogonalClassTypes(g);
    expect(catalog.classTypes[Symbol.iterator]().next().done).toBe(false);
    const info = catalog.classInfo({
      primary: [{ degree: 16, sign: -1 }],
      plusOne: 'absent',
      minusOne: 'absent',
      orientation: 'odd',
    });
    expect(info.parameter.cycles[0].element.constraints[0]).toMatchObject({
      kind: 'norm',
      fromDegree: 32,
      toDegree: 16,
    });
    expect(
      api.deligneLusztigExpression(
        g,
        Array.from({ length: 15 }, (_, i) => i + 1),
        info.parameter,
        16,
      ).terms,
    ).toHaveLength(16);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('rejects incompatible lattices, profiles, Witt signs and characteristic two', () => {
  for (const group of [
    api.rootdatum('so', 5),
    api.rootdatum('pso', 8),
    api.rootdatum('spin-', 6),
    api.rootdatum('halfspin', 12),
    api.rootdatum('sp', 4),
    api.rootdatum('gspin', 8),
    api.rootdatum('3D4'),
  ]) {
    expect(() => api.evenOrthogonalClassTypes(group)).toThrow(RangeError);
  }
  const g = api.rootdatum('so', 4);
  const cat = api.evenOrthogonalClassTypes(g);
  const profile = {
    primary: [{ degree: 2, sign: 1 }],
    plusOne: 'absent',
    minusOne: 'absent',
    orientation: 'odd',
  } as const;
  for (const q of [1, 2, 4, 6]) {
    expect(() => cat.specialize(q)).toThrow(RangeError);
  }
  expect(() => cat.classInfo({ ...profile, orientation: 'unique' })).toThrow(/orientation/);
  expect(() => cat.classInfo({ ...profile, primary: [] })).toThrow(/rank/);
  expect(() => cat.classInfo({ ...profile, primary: [{ degree: 2, sign: -1 }] })).toThrow(/Witt/);
  expect(() =>
    cat.classInfo({ ...profile, primary: [], minusOne: 'split', plusOne: 'split' }),
  ).toThrow(/orientation/);
  const info = cat.classInfo(profile);
  expect(() => api.deligneLusztigExpression(api.rootdatum('so-', 4), [], info.parameter)).toThrow(
    /Witt/,
  );
  expect(() =>
    api.deligneLusztigExpression(g, [], { ...info.parameter, orientation: 'unique' }),
  ).toThrow(/orientation/);
  const repeated = { ...info.parameter.cycles[0], multiplicity: 2 };
  expect(() =>
    api.deligneLusztigExpression(g, [], { ...info.parameter, cycles: [repeated] }),
  ).toThrow(/regular/);
  expect(() =>
    api
      .deligneLusztigExpression(g, [], info.parameter)
      .specialize({ fieldSize: 4, eigenvalues: { x1: new api.Rational(1, 15) } }),
  ).toThrow(/characteristic/);
});
