import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as green from '../src/unipotent/green/GreenKernel.js';
import { orthogonalPlaneOrder } from './fixtures/ProjectiveSymplecticJordanOracle.ts';

it('keeps the regular default and enables all Jordan profiles explicitly', () => {
  const group = api.rootdatum('psp', 2);
  const regular = api.projectiveSymplecticClassTypes(group);
  const all = api.projectiveSymplecticClassTypes(group, { scope: 'all' });
  expect(regular.classCount(3)).toBe(3n);
  expect(all.scope).toBe('all');
  expect(all.classCount(3)).toBe(5n);
  const orders = [...all.specialize(3)].flatMap((info) =>
    Array<bigint>(Number(info.classMultiplicity)).fill(
      info.centralizerOrder.evaluate(3).toBigInt(),
    ),
  );
  // PGSp2(3) = PGL2(3) = S4: the five cycle types give these centralizers.
  expect(orders.sort((a, b) => Number(a - b))).toEqual([3n, 4n, 4n, 8n, 24n]);
});

it('requires scalar symmetries to preserve rational labels, not just Jordan partitions', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const profile = {
    primary: [],
    selfDual: [
      { root: 'plus' as const, rank: 2, unipotentLabel: '22(11)' },
      { root: 'minus' as const, rank: 2, unipotentLabel: '22(2)' },
    ],
    multiplierSquareClass: 'square' as const,
  };
  const broken = catalog.classInfo({ ...profile, scalarOrder: 1 });
  const forbidden = catalog.classInfo({ ...profile, scalarOrder: 2 });
  expect(broken.lift.selfDualClasses.map((block) => block.partition)).toEqual([
    [2, 2],
    [2, 2],
  ]);
  expect(broken.classMultiplicity.branches.map((b) => b.polynomial.toJSON())).toEqual([
    { valuation: 0, coefficients: ['1'] },
    { valuation: 0, coefficients: ['1'] },
  ]);
  expect(broken.classExists(3)).toBe(true);
  expect(forbidden.classExists(3)).toBe(false);
  expect(broken.rationalScalarAction.selfDualFixed).toBe(false);

  const split = orthogonalPlaneOrder(3, [1, 2]);
  const nonsplit = orthogonalPlaneOrder(3, [1, 1]);
  expect([split, nonsplit]).toEqual([4n, 8n]);
  // u_B on a symplectic four-space has q^3 symmetric upper blocks and O(B) Levi factor.
  const first = 27n * split,
    second = 27n * nonsplit;
  expect(broken.centralizerOrder.evaluate(3).toBigInt()).toBe(first * second);
  const stable = catalog.classInfo({
    ...profile,
    selfDual: profile.selfDual.map((block) => ({ ...block, unipotentLabel: '22(2)' })),
    scalarOrder: 2,
  });
  expect(stable.classExists(3)).toBe(true);
  expect(stable.centralizerOrder.evaluate(3).toBigInt()).toBe(2n * second * second);
});

it('tests the exchange modulo one common similitude orbit of rational labels', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const info = catalog.classInfo({
    primary: [],
    selfDual: [
      { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
      { root: 'minus', rank: 1, unipotentLabel: '2(2)' },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 2,
  });
  expect(info.lift.selfDualUnipotentOrbit?.representatives).toHaveLength(2);
  expect(info.rationalScalarAction.selfDualFixed).toBe(true);
  expect(info.classExists(3)).toBe(true);
  // Two Sp2 regular centralizers, divided by the common multiplier index, then times scalar order.
  expect(info.centralizerOrder.toJSON()).toEqual(api.q.pow(2).mul(4).toJSON());
  expect(info.centralizerOrder.evaluate(3).toBigInt()).toBe(36n);
});

it('allocates partition colors jointly before taking scalar orbits', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const primary = [
    { degree: 1, sign: -1 as const, partition: [2] },
    { degree: 1, sign: -1 as const, partition: [1, 1] },
  ];
  for (const scalarOrder of [1, 2] as const) {
    const info = catalog.classInfo({
      primary,
      selfDual: [],
      multiplierSquareClass: 'nonsquare',
      scalarOrder,
    });
    let expected = 1n;
    if (scalarOrder === 2) {
      expected = 0n;
    }
    // At q=3 the two negative trace primaries are exchanged by negation.
    expect(info.classMultiplicity.evaluate(3).toBigInt()).toBe(expected);
  }
});

it('preserves exchanged self-dual factors over their quadratic return field', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const labels = ['2(11)', '2(2)'];
  const records = labels.map((unipotentLabel) =>
    catalog.classInfo({
      primary: [],
      selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel }],
      multiplierSquareClass: 'nonsquare',
      scalarOrder: 2,
    }),
  );
  expect(records.map((info) => info.lift.selfDualClasses[0].returnDegree)).toEqual([2, 2]);
  expect(records.map((info) => info.classMultiplicity.evaluate(3).toBigInt())).toEqual([1n, 1n]);
  expect(records.map((info) => info.centralizerOrder.evaluate(3).toBigInt())).toEqual([36n, 36n]);
  expect(records[0].name).not.toBe(records[1].name);
});

it('matches every S6 class centralizer in characteristic two', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), {
    scope: 'all',
    characteristic: 2,
  });
  const inventory = [...catalog.specialize(2)];
  const centralizers = inventory.flatMap((info) =>
    Array<bigint>(Number(info.classMultiplicity)).fill(
      info.centralizerOrder.evaluate(2).toBigInt(),
    ),
  );
  // PGSp4(2) = Sp4(2) = S6; C_S6(lambda) = product_i i^m_i m_i!.
  expect(centralizers.sort((a, b) => Number(a - b))).toEqual([
    5n,
    6n,
    6n,
    8n,
    8n,
    16n,
    18n,
    18n,
    48n,
    48n,
    720n,
  ]);
  expect(catalog.classCount(2)).toBe(11n);
  expect(
    inventory.reduce(
      (sum, info) => sum + info.classMultiplicity * info.classSize.evaluate(2).toBigInt(),
      0n,
    ),
  ).toBe(720n);
});

it('counts mixed families without constructing Green factors', () => {
  const spy = vi.spyOn(green, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green factors were requested');
  });
  try {
    const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 6), { scope: 'all' });
    expect(catalog.classCount(3)).toBeGreaterThan(14n);
    expect(catalog.classCountFormula.evaluate(3).toBigInt()).toBe(catalog.classCount(3));
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});
