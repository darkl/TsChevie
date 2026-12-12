import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { multiply, integerInverse, transpose } from '../src/algebra/Matrix.js';
import { fixedTorusLattice } from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import {
  verifyProjectiveSymplecticCounts,
  verifyProjectiveSymplecticRepresentatives,
} from './fixtures/verify-projective-symplectic-catalog.ts';
import { polynomialProjectiveSymplecticCounts } from './fixtures/SymplecticPolynomialOracle.ts';

for (const q of [2, 3, 5, 7]) {
  const maximum = Math.min(4, Math.floor(Math.log(1000) / Math.log(q)));
  for (let rank = 1; rank <= maximum; rank++) {
    it('matches actual projective polynomial orbits q=' + q + ', rank=' + rank, () => {
      const expected = polynomialProjectiveSymplecticCounts(q, rank);
      let characteristic: 0 | 2 = 0;
      if (q === 2) {
        characteristic = 2;
      }
      const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2 * rank), {
        characteristic,
      });
      const actual = new Map<string, { count: bigint; centralizerOrder: bigint }>();
      for (const info of catalog.specialize(q)) {
        const key =
          info.profile.multiplierSquareClass +
          '|' +
          info.profile.primary.map((p) => p.degree + ':' + p.sign).join(',') +
          '|' +
          info.profile.scalarOrder;
        const centralizerOrder = info.centralizerOrder.evaluate(q).toBigInt();
        actual.set(key, { count: info.classMultiplicity, centralizerOrder });
        expect(catalog.groupOrder.evaluate(q).div(centralizerOrder).denominator).toBe(1n);
      }
      expect(actual).toEqual(expected);
      expect(catalog.classCount(q)).toBe(
        [...expected.values()].reduce((sum, c) => sum + c.count, 0n),
      );
    });
  }
}

it('agrees with full PGL2 rational points in both characteristics, including centralizer components', () => {
  for (const q of [2, 3, 4, 5, 7, 8, 9]) {
    let characteristic: 0 | 2 = 0;
    if (q % 2 === 0) {
      characteristic = 2;
    }
    const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2), { characteristic });
    const pgl = api.projectiveLinearClassTypes(api.rootdatum('pgl', 2));
    const counts = new Map<string, bigint>();
    const expected = new Map<string, bigint>();
    for (const info of catalog.specialize(q)) {
      const key = info.profile.scalarOrder + '|' + info.centralizerOrder.evaluate(q).toString();
      counts.set(key, (counts.get(key) ?? 0n) + info.classMultiplicity);
    }
    for (const info of pgl.specialize(q)) {
      const key = info.profile.scalarOrder + '|' + info.centralizerOrder;
      expected.set(key, (expected.get(key) ?? 0n) + info.classMultiplicity);
    }
    expect(counts).toEqual(expected);
    expect(catalog.groupOrder.equals(pgl.groupOrder)).toBe(true);
  }
});

it('retains exact congruence-dependent simultaneous stabilizers in a mixed signed profile', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 6));
  const primary = [
    { degree: 2, sign: 1 as const },
    { degree: 1, sign: -1 as const },
  ];
  const square = catalog.classInfo({ primary, multiplierSquareClass: 'square', scalarOrder: 2 });
  const nonsquare = catalog.classInfo({
    primary,
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  expect(
    square.classMultiplicity.branches.map((b) => [b.modulus, b.residue, b.polynomial.toJSON()]),
  ).toEqual([
    [4, 1, { valuation: 0, coefficients: [] }],
    [4, 3, { valuation: 0, coefficients: ['-1/2', '1/2'] }],
  ]);
  expect(square.classExists(3)).toBe(true);
  expect(square.classExists(5)).toBe(false);
  expect(nonsquare.classExists(3)).toBe(false);
  expect(nonsquare.classExists(5)).toBe(true);
  expect(square.connectedOrderPolynomial.equals(api.q.pow(2).sub(1).mul(api.q.add(1)))).toBe(true);
  expect(square.centralizerOrder.equals(square.connectedOrderPolynomial.mul(2))).toBe(true);
  expect(square.lift.parameter.cycles.map((c) => [c.length, c.sign, c.multiplicity])).toEqual([
    [1, -1, 1],
    [2, 1, 1],
  ]);
});

it('keeps rational lift branches distinct when their geometric involution points coincide', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2));
  const square = catalog.classInfo({
    primary: [{ degree: 1, sign: -1 }],
    multiplierSquareClass: 'square',
    scalarOrder: 2,
  });
  const nonsquare = catalog.classInfo({
    primary: [{ degree: 1, sign: 1 }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const a = square.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { mu: new api.Rational(0), x1: new api.Rational(1, 4) },
  });
  const b = nonsquare.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { mu: new api.Rational(1, 2), x1: new api.Rational(0) },
  });
  expect(a.element.equals(b.element)).toBe(true);
  expect(a.rationalKey).not.toBe(b.rationalKey);
  expect([a.centralizerOrder, b.centralizerOrder]).toEqual([8n, 4n]);
  expect(a.frobeniusWord.length).toBe(1);
  expect(b.frobeniusWord).toEqual([]);
});

it('preserves the original lattice and labels under root reordering and an integral shear', () => {
  const original = api.rootdatum('psp', 6);
  const change = [
    [1, 2, 0],
    [0, 1, -1],
    [0, 0, 1],
  ];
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
  const catalog = api.projectiveSymplecticClassTypes(coset);
  expect(catalog.group).toBe(group);
  expect(catalog.coset).toBe(coset);
  const profile = {
    primary: [
      { degree: 2, sign: 1 as const },
      { degree: 1, sign: -1 as const },
    ],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 2 as const,
  };
  const native = api.projectiveSymplecticClassTypes(original).classInfo(profile);
  const moved = catalog.classInfo(profile);
  const options = {
    fieldSize: 3,
    eigenvalues: {
      mu: new api.Rational(0),
      x1: new api.Rational(1, 4),
      x2: new api.Rational(1, 8),
    },
  };
  const a = native.rationalRepresentative(options),
    b = moved.rationalRepresentative(options);
  expect(a.rationalKey).toBe(b.rationalKey);
  expect(b.element.pullback(change).coordinates).toEqual(a.element.coordinates);
  expect(b.element.pow(3).act(b.frobeniusWord).equals(b.element)).toBe(true);
  expect(fixedTorusLattice(b.connectedCentralizer.F, 3n).order).toBe(32n);
  expect(b.scalarStabilizer.rationalOrder).toBe(2);
  expect(b.scalarStabilizer.geometricOrder).toBe(2);
});

it('retains common scalar covariance and never infers a projective class from the spectrum alone', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4));
  const info = catalog.classInfo({
    primary: [
      { degree: 1, sign: 1 },
      { degree: 1, sign: -1 },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  const a = info.rationalRepresentative({
    fieldSize: 5,
    eigenvalues: {
      mu: new api.Rational(0),
      x1: new api.Rational(1, 4),
      x2: new api.Rational(1, 6),
    },
  });
  const b = info.rationalRepresentative({
    fieldSize: 5,
    eigenvalues: {
      mu: new api.Rational(1, 2),
      x1: new api.Rational(1, 2),
      x2: new api.Rational(5, 12),
    },
  });
  expect(a.rationalKey).toBe(b.rationalKey);
  expect(a.element.equals(b.element)).toBe(true);
  expect(a.centralizerOrder).toBe(24n);
  expect(a.element.pow(5).act(a.frobeniusWord).equals(a.element)).toBe(true);
});

it('keeps counts q-free and rejects other isogenies, nonregular profiles and incompatible fields', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was selected');
  });
  try {
    const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 10));
    const first = catalog.classTypes[Symbol.iterator]().next();
    expect(first.done).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
  expect(() => api.projectiveSymplecticClassTypes(api.rootdatum('sp', 6))).toThrow(/adjoint/);
  expect(() => api.projectiveSymplecticClassTypes(api.rootdatum('csp', 6))).toThrow(/adjoint/);
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 6));
  expect(() => catalog.classCount(4)).toThrow(/odd/);
  const invalid = {
    primary: [{ degree: 3, sign: 1 as const }],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 3,
  };
  expect(() => {
    const result: unknown = Reflect.apply(catalog.classInfo, catalog, [invalid]);
    expect(result).toBeUndefined();
  }).toThrow(/scalar/);
  expect(() =>
    catalog.classInfo({
      primary: [{ degree: 1, sign: 1 }],
      multiplierSquareClass: 'square',
      scalarOrder: 1,
    }),
  ).toThrow(/rank/);
});

it('requires scalar components to preserve the form when the bare spectrum has a C4 symmetry', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4));
  const info = catalog.classInfo({
    primary: [
      { degree: 1, sign: 1 },
      { degree: 1, sign: 1 },
    ],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const value = info.rationalRepresentative({
    fieldSize: 5,
    eigenvalues: {
      mu: new api.Rational(1, 4),
      x1: new api.Rational(0),
      x2: new api.Rational(1, 2),
    },
  });
  expect(value.scalarStabilizer.geometricOrder).toBe(2);
  expect(value.centralizerOrder).toBe(32n);
});

it('distinguishes two regular symplectic forms on the same unordered lift spectrum', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4));
  const primary = [
    { degree: 1, sign: 1 as const },
    { degree: 1, sign: 1 as const },
  ];
  const a = catalog
    .classInfo({ primary, multiplierSquareClass: 'square', scalarOrder: 2 })
    .rationalRepresentative({
      fieldSize: 7,
      eigenvalues: {
        mu: new api.Rational(1, 3),
        x1: new api.Rational(0),
        x2: new api.Rational(1, 2),
      },
    });
  const b = catalog
    .classInfo({ primary, multiplierSquareClass: 'nonsquare', scalarOrder: 2 })
    .rationalRepresentative({
      fieldSize: 7,
      eigenvalues: {
        mu: new api.Rational(5, 6),
        x1: new api.Rational(0),
        x2: new api.Rational(1, 2),
      },
    });
  expect(a.rationalKey).not.toBe(b.rationalKey);
  expect([a.centralizerOrder, b.centralizerOrder]).toEqual([72n, 72n]);
});

it('retains noninvolutive signed return transport in both degree-three branches', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 6));
  for (const sign of [1, -1] as const) {
    const info = catalog.classInfo({
      primary: [{ degree: 3, sign }],
      multiplierSquareClass: 'square',
      scalarOrder: 1,
    });
    let order = 26;
    if (sign === -1) {
      order = 28;
    }
    const value = info.rationalRepresentative({
      fieldSize: 3,
      eigenvalues: { mu: new api.Rational(0), x1: new api.Rational(1, order) },
    });
    expect(value.element.pow(3).act(value.frobeniusWord).equals(value.element)).toBe(true);
    expect(fixedTorusLattice(value.connectedCentralizer.F, 3n).order).toBe(BigInt(order));
  }
});

it('checks a held-out rank-six polynomial inventory with the first odd-divisor inversion', () => {
  const expected = polynomialProjectiveSymplecticCounts(3, 6);
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 12));
  for (const info of catalog.classTypes) {
    const key =
      info.profile.multiplierSquareClass +
      '|' +
      info.profile.primary.map((p) => p.degree + ':' + p.sign).join(',') +
      '|' +
      info.profile.scalarOrder;
    expect(info.classMultiplicity.evaluate(3).toBigInt(), key).toBe(expected.get(key)?.count ?? 0n);
  }
  expect(catalog.classCount(3)).toBe([...expected.values()].reduce((sum, c) => sum + c.count, 0n));
});

it('runs the shared installed-API count and independent small-group controls', () => {
  verifyProjectiveSymplecticCounts(api);
});

it('runs the shared installed-API rational-label and common-scalar controls', () => {
  verifyProjectiveSymplecticRepresentatives(api);
});

it('keeps numerical inventory and total-count construction independent of lazy lift records', () => {
  const spy = vi.spyOn(api.SymplecticClassCatalog.prototype, 'classInfo').mockImplementation(() => {
    throw new Error('A lift record was requested');
  });
  try {
    const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 6));
    expect(catalog.classCount(3)).toBe(14n);
    expect(catalog.classCountFormula.evaluate(3).toBigInt()).toBe(14n);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});
