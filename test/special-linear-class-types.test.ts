import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { bigInverse, multiply, toBig, toNumbers, transpose } from '../src/algebra/Matrix.js';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import {
  verifySpecialLinearCounts,
  verifySpecialLinearMarks,
} from './fixtures/verify-special-linear-class-types.ts';

it('enforces determinant one even when every GL orbit is available', () =>
  verifySpecialLinearCounts(api));

it('retains the SL5 lattice and multiplies the two independent field norms', () =>
  verifySpecialLinearMarks(api));

it('gives the exact Fulman–Guralnick Theorem 2.4 polynomial and parity correction without listing profiles', () => {
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  try {
    for (let n = 1; n <= 16; n++) {
      const catalog = api.specialLinearClassTypes(api.rootdatum('sl', n));
      const coefficients = Array.from({ length: n }, (_, i) => (-1) ** (n - 1 - i));
      const terms = [
        {
          order: 1,
          polynomial: new api.RationalLaurentPolynomial(new api.LaurentPolynomial(coefficients)),
        },
      ];
      if (n % 2 === 0) {
        terms.push({ order: 2, polynomial: new api.RationalLaurentPolynomial(-1) });
      }
      expect(catalog.classCountFormula.terms).toEqual(terms);
      for (const q of [2n, 3n, 4n, 9n]) {
        const average = (q ** BigInt(n) - (-1n) ** BigInt(n)) / (q + 1n);
        expect(catalog.classCount(q)).toBe(average - BigInt(n % 2 === 0 && q % 2n !== 0n));
      }
    }
    expect(profiles).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

// Independent oracle over prime fields. Trial division in increasing
// degree removes each irreducible factor before any of its multiples.
function monic(code: number, degree: number, p: number): number[] {
  const result = [];
  for (let i = 0; i < degree; i++) {
    result.push(code % p);
    code = Math.floor(code / p);
  }
  result.push(1);
  return result;
}

function divide(f: number[], g: number[], p: number): number[] | undefined {
  const remainder = f.slice();
  const quotient = [];
  for (let j = f.length - g.length; j >= 0; j--) {
    const lead = remainder[j + g.length - 1];
    quotient[j] = lead;
    for (let i = 0; i < g.length; i++) {
      remainder[i + j] = (remainder[i + j] - g[i] * lead + p * p) % p;
    }
  }
  if (remainder.some((c) => c !== 0)) {
    return undefined;
  }
  return quotient;
}

function squarefreeDegrees(f: number[], p: number): number[] | undefined {
  const degrees = [];
  for (let d = 1; 2 * d < f.length; d++) {
    for (let k = 1; k < p ** d && 2 * d < f.length; k++) {
      if (k % p === 0) {
        continue;
      }
      const g = monic(k, d, p);
      const quotient = divide(f, g, p);
      if (quotient !== undefined) {
        if (divide(quotient, g, p) !== undefined) {
          return undefined;
        }
        f = quotient;
        degrees.push(d);
      }
    }
  }
  degrees.push(f.length - 1);
  return degrees;
}

it('counts every profile through SL6 by squarefree monic polynomials with constant term (−1)^n', () => {
  for (const p of [2, 3, 5]) {
    for (let n = 1; n <= 6; n++) {
      const counts = new Map<string, bigint>();
      const constant = (p + (-1) ** n) % p;
      for (let code = 0; code < p ** (n - 1); code++) {
        const factors = squarefreeDegrees(monic(code * p + constant, n, p), p);
        if (factors !== undefined) {
          const key = factors.join(',');
          counts.set(key, (counts.get(key) ?? 0n) + 1n);
        }
      }
      const catalog = api.specialLinearClassTypes(api.rootdatum('sl', n));
      const observed = new Map<string, bigint>();
      for (const family of catalog.classTypes) {
        const key = family.profile.primary.map((c) => c.degree).join(',');
        expect(family.classMultiplicity.evaluate(p).toBigInt(), key).toBe(counts.get(key) ?? 0n);
        expect(family.classExists(p)).toBe(counts.has(key));
        expect(family.centralizerOrder.mul(family.classSize).equals(catalog.groupOrder)).toBe(true);
      }
      for (const family of catalog.specialize(p)) {
        observed.set(
          family.profile.primary.map((c) => c.degree).join(','),
          family.classMultiplicity,
        );
      }
      expect(observed).toEqual(counts);
      expect(catalog.classCount(p)).toBe([...counts.values()].reduce((a, b) => a + b, 0n));
    }
  }
});

it('agrees with finite rational centralizer orders in split A lattices', () => {
  for (const n of [1, 2, 3, 4]) {
    const group = api.rootdatum('sl', n);
    const catalog = api.specialLinearClassTypes(group);
    for (const q of [2, 3]) {
      const finite = api.semisimpleClasses(group, q);
      const orders = finite.classes
        .filter(
          (c) =>
            finite.geometricClasses[c.geometricIndex].centralizer.connected.semisimpleRank === 0,
        )
        .map((c) => c.rationalClass.centralizerOrder);
      const predicted = [...catalog.specialize(q)].flatMap((c) =>
        Array<bigint>(Number(c.classMultiplicity)).fill(c.centralizerOrder),
      );
      expect(predicted.sort()).toEqual(orders.sort());
    }
  }
});

it('transports a determinant-one spectrum in a reordered unimodular root frame', () => {
  const G = api.rootdatum('sl', 4);
  const change = [
    [1, 2, 0],
    [0, 1, 0],
    [0, 1, 1],
  ];
  const inverse = toNumbers(bigInverse(toBig(change)));
  const order = [1, 0, 2];
  const moved = new api.RootDatum(
    multiply(
      order.map((i) => G.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => G.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const coset = api.spets(moved);
  const original = api.specialLinearClassTypes(G);
  const transported = api.specialLinearClassTypes(coset);
  expect(transported.group).toBe(moved);
  expect(transported.coset).toBe(coset);
  expect(transported.weightFrame).toEqual(multiply(original.weightFrame, change));
  const profile = { primary: [{ degree: 4, partition: [1] }] };
  const options = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 40) } };
  const point = original.classInfo(profile).representative(options);
  expect(transported.classInfo(profile).representative(options).toJSON()).toEqual(
    point.pullback(inverse).toJSON(),
  );

  const word = [0, 1, 2];
  const fixed = original.expression(word, profile);
  const formula = transported.expression(
    word.map((i) => order.indexOf(i)),
    profile,
  );
  expect(formula.torus.parent).toBe(coset);
  expect(formula.coordinateWeights).toEqual(multiply(fixed.coordinateWeights, change));
  expect(formula.terms).toEqual(fixed.terms);
  expect(formula.terms).toHaveLength(4);
});

it('rejects non-SL lattices, invalid periods, collisions, and repeated eigenvalues', () => {
  for (const G of [
    api.rootdatum('pgl', 4),
    api.rootdatum('slmod', 4, 2),
    api.rootdatum('gl', 4),
    api.rootdatum('su', 4),
    api.rootdatum('sp', 4),
  ]) {
    expect(() => api.specialLinearClassTypes(G)).toThrow(RangeError);
  }
  const catalog = api.specialLinearClassTypes(api.rootdatum('sl', 4));
  for (const partition of [[2], [1, 1]]) {
    expect(() => catalog.classInfo({ primary: [{ degree: 2, partition }] })).toThrow(/regular/);
  }
  const pair = { degree: 2, partition: [1] };
  const info = catalog.classInfo({ primary: [pair, pair] });
  for (const x2 of [0, new api.Rational(3, 8), new api.Rational(1, 7)]) {
    expect(() =>
      info.representative({ fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 8), x2 } }),
    ).toThrow(RangeError);
  }
  expect(() => catalog.specialize(6)).toThrow(RangeError);
  expect(() => catalog.classCount(1)).toThrow(RangeError);
  for (const value of [
    catalog,
    info,
    info.profile,
    info.parameter,
    info.parameter.conditions,
    info.classMultiplicity.terms,
  ]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
});
