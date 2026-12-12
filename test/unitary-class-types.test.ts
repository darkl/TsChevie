import { expect, it, vi } from 'vitest';
import { bigInverse, multiply, toBig, toNumbers, transpose } from '../src/algebra/Matrix.js';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as api from '../src/index.js';
import { verifyUnitarySupply, verifyUnitaryTotals } from './fixtures/verify-unitary-class-types.ts';

it('recovers the full unitary class-count and class-equation polynomials', () => {
  verifyUnitaryTotals(api);
});

it('separates exact orbit availability from Jordan multiplicities', () => {
  verifyUnitarySupply(api);
});

it('distinguishes odd unitary returns from even linear returns in one family', () => {
  const G = api.rootdatum('u', 8);
  const catalog = api.unitaryClassTypes(G);
  const info = catalog.classInfo({
    primary: [
      { degree: 3, partition: [2] },
      { degree: 2, partition: [1] },
    ],
  });
  expect(info.name).toBe('2:[1] | 3:[2]');
  expect(info.isSemisimple).toBe(false);
  const [linear, unitary] = info.parameter.primary;
  expect(linear.element.field.degree).toBe(2);
  expect(linear.element.constraints).toEqual([]);
  expect(unitary.element.field.degree).toBe(6);
  expect(unitary.element.constraints).toEqual([
    {
      kind: 'norm',
      value: unitary.element.expression,
      fromDegree: 6,
      toDegree: 3,
      equals: api.symbolicConstant(1).expression,
    },
  ]);
  // GL1(q²) and a regular block in U2(q³).
  const q = new api.LaurentPolynomial([0, 1]);
  expect(info.centralizerOrder.equals(q.pow(2).sub(1).mul(q.pow(3).add(1)).shift(3))).toBe(true);
});

it('retains the full Frobenius, including on U1 and U2, and excludes special and projective lattices', () => {
  for (const n of [1, 2, 4]) {
    const G = api.rootdatum('u', n);
    const catalog = api.unitaryClassTypes(G);
    expect(catalog.group).toBe(G.W);
    expect(catalog.coset).toBe(G);
    expect(catalog.rank).toBe(n);
    expect(() => api.unitaryClassTypes(api.spets(G.W))).toThrow(/unitary/i);
  }
  expect(() => api.unitaryClassTypes(api.rootdatum('su', 4))).toThrow(RangeError);
  const projective = api.rootdatum('psu', 4);
  if (!(projective instanceof api.RootDatumCoset)) {
    throw new Error('Expected a projective unitary coset');
  }
  expect(() => api.unitaryClassTypes(projective)).toThrow(RangeError);
});

it('checks finite rational orbits and their unipotent fibers against the catalog', () => {
  for (const [n, q] of [
    [1, 2],
    [2, 3],
    [3, 2],
    [4, 2],
    [4, 3],
  ]) {
    const G = api.rootdatum('u', n);
    const catalog = api.unitaryClassTypes(G);
    const rational = api.semisimpleClasses(G, q);
    const expected = new Map<bigint, bigint>();
    let total = 0n;
    for (const cl of rational.classes) {
      const order = cl.rationalClass.centralizerOrder;
      expected.set(order, (expected.get(order) ?? 0n) + 1n);
      const mixed = api.mixedClasses(
        rational.geometricClasses[cl.geometricIndex],
        cl.rationalClass,
      );
      total += BigInt(mixed.classes.length);
    }
    const observed = new Map<bigint, bigint>();
    for (const entry of catalog.specialize(q)) {
      if (entry.isSemisimple) {
        const order = entry.centralizerOrder;
        observed.set(order, (observed.get(order) ?? 0n) + entry.classMultiplicity);
      }
    }
    expect(observed).toEqual(expected);
    expect(catalog.classCount(q)).toBe(total);
  }
});

// Enumerate the permutation induced by −q on the roots fixed by its
// d-th power. This counts actual cycles without using Möbius inversion.
function countOrbits(q: number, degree: number): number {
  const order = q ** degree - (-1) ** degree;
  const seen = new Set<number>();
  let count = 0;
  for (let seed = 0; seed < order; seed++) {
    if (seen.has(seed)) {
      continue;
    }
    let length = 0;
    let current = seed;
    do {
      seen.add(current);
      current = (((-q * current) % order) + order) % order;
      length++;
    } while (current !== seed);
    if (length === degree) {
      count++;
    }
  }
  return count;
}

it('counts exact unitary periods in odd and even fields', () => {
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 6));
  for (const q of [2, 3, 4, 5]) {
    for (let d = 1; d <= 6; d++) {
      expect(catalog.orbitCount(d).evaluate(q).toBigInt()).toBe(BigInt(countOrbits(q, d)));
    }
  }
});

it('certifies a transported lattice with reordered paired roots', () => {
  const original = api.rootdatum('u', 4);
  const change = [
    [1, 2, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 3],
    [0, 0, 0, 1],
  ];
  const inverse = toNumbers(bigInverse(toBig(change)));
  const order = [2, 0, 1];
  const group = new api.RootDatum(
    multiply(
      order.map((i) => original.W.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => original.W.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const transported = api.spets(group, multiply(multiply(inverse, original.F), change));
  const catalog = api.unitaryClassTypes(transported);
  const basis = catalog.weightFrame;
  expect(catalog.coset).toBe(transported);
  expect(catalog.group).toBe(group);
  expect(multiply(basis, transported.F)).toEqual(multiply(original.F, basis));
  expect(catalog.classCount(3)).toBe(188n);

  const profile = {
    primary: [
      { degree: 1, partition: [1, 1] },
      { degree: 2, partition: [1] },
    ],
  };
  const formula = catalog.expression([order.indexOf(1)], profile);
  const standard = api.unitaryClassTypes(original).expression([1], profile);
  expect(formula.terms).toEqual(standard.terms);
  expect(formula.terms).toHaveLength(2);
  expect(formula.coordinateWeights).toEqual(basis.slice(0, 3));
  expect(multiply(basis, formula.torus.F)).toEqual(multiply(standard.torus.F, basis));
});

it('normalizes and freezes profiles and validates dimensions, orbit lengths and fields', () => {
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 5));
  const input = [
    { degree: 2, partition: [1] },
    { degree: 1, partition: [1, 2] },
  ];
  const info = catalog.classInfo({ primary: input });
  input[1].partition[1] = 5;
  expect(info.name).toBe('1:[2,1] | 2:[1]');
  expect(catalog.classInfo(info.profile).name).toBe(info.name);
  for (const part of [
    catalog,
    info,
    info.profile,
    info.profile.primary,
    info.profile.primary[0].partition,
    info.conditions,
    info.parameter.primary,
  ]) {
    expect(Object.isFrozen(part)).toBe(true);
  }
  for (const degree of [0, -2, 1.5, NaN]) {
    expect(() => catalog.orbitCount(degree)).toThrow(RangeError);
    expect(() => catalog.classInfo({ primary: [{ degree, partition: [1] }] })).toThrow(RangeError);
  }
  for (const partition of [[], [0], [1.5, 3.5], [1], [6]]) {
    expect(() => catalog.classInfo({ primary: [{ degree: 1, partition }] })).toThrow(RangeError);
  }
  for (const q of [1, 6, 12]) {
    expect(() => info.classExists(q)).toThrow(RangeError);
    expect(() => catalog.classCount(q)).toThrow(RangeError);
    expect(() => catalog.specialize(q)).toThrow(RangeError);
  }
});

it('counts in higher rank without materializing the catalog or constructing a Green table', () => {
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  const orders = vi.spyOn(linear, 'linearCentralizerOrder');
  const green = vi.spyOn(kernel, 'greenFactorization');
  try {
    const catalog = api.unitaryClassTypes(api.rootdatum('u', 16));
    expect(catalog.classCount(2)).toBe(520326n);
    expect(profiles).not.toHaveBeenCalled();
    const first = catalog.classTypes[Symbol.iterator]().next().value;
    expect(first?.profile.primary).toHaveLength(16);
    expect(first?.classExists(2)).toBe(false);
    expect(orders).not.toHaveBeenCalled();
    expect(green).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});
