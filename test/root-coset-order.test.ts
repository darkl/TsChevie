import { expect, it, vi } from 'vitest';
import * as matrices from '../src/algebra/Matrix.js';
import * as api from '../src/rootdata/index.js';
import {
  identity,
  integerInverse,
  matrixPower,
  multiply,
  transpose,
} from '../src/algebra/Matrix.js';

it('normalizes a longest-element chamber using one initial action on each paired root list', () => {
  // In E8 the longest element acts as -I. There are 120 left descents
  // along a reduced expression but only one input matrix to certify.
  const W = api.coxgroup('E', 8),
    negative = identity(8).map((row) => row.map((x) => -x)),
    product = vi.spyOn(matrices, 'multiply'),
    inversion = vi.spyOn(matrices, 'integerInverse');
  try {
    const normalized = api.spets(W, negative);
    expect(normalized.F).toEqual(identity(8));
    expect(normalized.phi).toEqual(W.roots.map((_, r) => r));
    expect(product.mock.calls.filter(([rows]) => rows === W.roots)).toHaveLength(1);
    expect(product.mock.calls.filter(([rows]) => rows === W.coroots)).toHaveLength(1);
    expect(inversion.mock.calls.filter(([input]) => input === negative)).toHaveLength(1);
  } finally {
    product.mockRestore();
    inversion.mockRestore();
  }
});

it('verifies ambient origins on full paired lattices rather than trusting an order bound', () => {
  const W = api.rootdatum('sl', 3),
    parent = api.spets(W),
    child = api.subspets(parent, [], [0, 1]);
  expect(child.orderBigInt).toBe(3n);
  expect((): void => {
    const result: unknown = Reflect.construct(api.RootDatumCoset, [
      parent.W,
      parent.F,
      { kind: 'power', parent: { ...parent, orderBigInt: 7n }, exponent: 1 },
    ]);
    expect(result).toBeInstanceOf(api.RootDatumCoset);
  }).toThrow(/certified parent/);
  expect((): void => {
    const result: unknown = Reflect.construct(api.RootDatumCoset, [
      parent.W,
      parent.F,
      { kind: 'unverified', parent, word: [] },
    ]);
    expect(result).toBeInstanceOf(api.RootDatumCoset);
  }).toThrow(/origin/);
  expect(
    () => new api.RootDatumCoset(child.W, child.F, { kind: 'ambient', parent, word: [] }),
  ).toThrow(/reproduce/);
  const mismatched = new api.RootDatum([[1, 0]], [[2, 1]], { rank: 2 });
  expect(
    () => new api.RootDatumCoset(mismatched, identity(2), { kind: 'ambient', parent, word: [] }),
  ).toThrow(/paired/);
  expect(
    () => new api.RootDatumCoset(child.W, child.F, { kind: 'power', parent, exponent: 1 }),
  ).toThrow(/same full paired/);
  expect(
    () => new api.RootDatumCoset(parent.W, parent.F, { kind: 'power', parent, exponent: 2.5 }),
  ).toThrow(RangeError);
});
it('retains exact powers and the inverse-root convention at bigint exponents', () => {
  const parent = api.rootdatum('3D4'),
    k = 3n * 2n ** 70n + 1n;
  expect(parent.power(k).F).toEqual(parent.F);
  expect(parent.power(0n).orderBigInt).toBe(1n);
  expect(parent.power(-1n).orderBigInt).toBe(3n);
  expect(parent.power(3n).orderBigInt).toBe(1n);
  expect(parent.frobeniusRoot(0, k)).toBe(parent.frobeniusRoot(0, 1));
  expect(parent.actCharacter([1, 0, 0, 0], k)).toEqual(parent.actCharacter([1, 0, 0, 0], 1));
  expect(parent.actCocharacter([1, 0, 0, 0], k)).toEqual(parent.actCocharacter([1, 0, 0, 0], 1));
  expect(matrixPower(parent.F, -k)).toEqual(integerInverse(parent.F));
});
it('retains central Frobenius in torus and full-subsystem forms on a sheared lattice', async () => {
  const W = api.rootdatum('gl', 4),
    P = [
      [1, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ],
    G = new api.RootDatum(
      multiply(W.simpleroots, P),
      multiply(W.simplecoroots, transpose(integerInverse(P))),
      { rank: 4 },
    ),
    parent = api.spets(
      G,
      multiply(
        multiply(
          P,
          identity(4).map((r) => r.map((x) => -x)),
        ),
        integerInverse(P),
      ),
    );
  for (const roots of [[], [0, 1, 2]]) {
    const T = await api.rationalTwistings(parent, roots);
    for (const e of T.entries()) {
      expect(e.subcoset.W.rank).toBe(4);
      expect(matrixPower(e.subcoset.F, e.order)).toEqual(identity(4));
      expect(e.subcoset.orderBigInt).toBe(e.order);
      expect(e.order % 2n).toBe(0n);
    }
  }
  const pure = api.spets(api.torus(2), [
      [0, -1],
      [1, -1],
    ]),
    T = await api.rationalTwistings(pure, []);
  expect(T.entry(0).subcoset.F).toEqual(pure.F);
  expect(T.entry(0).order).toBe(3n);
});
