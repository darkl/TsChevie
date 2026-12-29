import { expect, it, vi } from 'vitest';
import * as api from '../src/rootdata/index.js';
import * as enumeration from '../src/coxeter/WeylEnumeration.js';
import { Coxeter } from '../src/coxeter/Coxeter.js';

it('uses a small E8/E7 quotient without ambient Weyl enumeration or a table axis', async () => {
  const spy = vi.spyOn(enumeration, 'enumerateWeylGroup').mockImplementation(() => {
    throw new Error('Ambient enumeration must not be called');
  });
  try {
    const parent = api.coxgroup('E', 8),
      T = await api.rationalTwistings(parent, [0, 1, 2, 3, 4, 5, 6]);
    expect(T.isParabolic).toBe(true);
    expect(T.subgroupOrder).toBe(2903040n);
    expect(T.quotientOrder).toBe(2n);
    expect(T.size).toBe(2n);
    expect(T.computation.quotientElements).toBe(2);
    expect([...T.entries()].map((e) => e.subcoset.orderBigInt)).toEqual([1n, 2n]);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});
it('keeps the canonical relative classes independent of the chosen transporter', async () => {
  const parent = api.rootdatum('u', 4),
    roots = [0],
    first = await api.rationalTwistings(parent, roots),
    other = await api.rationalTwistings(parent, roots, {
      transporter: [0, ...first.entry(1).word],
    });
  expect(other.toArray().map((e) => e.word)).toEqual(first.toArray().map((e) => e.word));
  expect(other.toArray().map((e) => e.subcoset.F)).toEqual(
    first.toArray().map((e) => e.subcoset.F),
  );
  for (const entry of first.entries()) {
    expect(other.classOf([0, ...entry.word])).toBe(entry.index);
  }
  await expect(api.rationalTwistings(parent, roots, { transporter: [] })).rejects.toThrow(
    /normalize/,
  );
});
it('validates computation, quotient and dense bounds without hiding unsupported work', async () => {
  const W = api.rootdatum('gl', 5);
  await expect(api.rationalTwistings(W, [0], { maximumQuotientElements: 5 })).rejects.toThrow(
    /maximumQuotientElements/,
  );
  await expect(api.rationalTwistings(W, [0], { maximumOperations: 0 })).rejects.toThrow(
    /maximumOperations/,
  );
  await expect(api.rationalTwistings(W, [0], { maximumObjects: 0 })).rejects.toThrow(
    /maximumObjects/,
  );
  for (const invalid of [-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    await expect(
      api.rationalTwistings(W, [0], { maximumQuotientElements: invalid }),
    ).rejects.toThrow(RangeError);
  }
  const T = await api.rationalTwistings(W, [0]);
  expect(() => T.toArray(2)).toThrow(/maximumClasses/);
  expect(T.toArray(3)).toHaveLength(3);
  expect(Object.isFrozen(T.toArray())).toBe(true);
  for (const i of [-1, 3, 0.5, 2n ** 60n]) {
    expect(() => T.entry(i)).toThrow(RangeError);
  }
  expect(() => T.classOf([1])).toThrow(/normalize/);
  expect(() => T.classOf(Array<number>(1))).toThrow(RangeError);
  const large = await api.rationalTwistings(api.rootdatum('sl', 30), [], {
    maximumQuotientElements: 0,
  });
  expect(large.size).toBe(5604n);
  expect(large.computation.quotientElements).toBe(0);
  expect(() => large.toArray(10)).toThrow(/maximumClasses/);
});
it('snapshots options and roots, preserves ordered paired bases and rejects holes', async () => {
  const W = api.rootdatum('sl', 4),
    roots = [2, 0],
    options = { transporter: [] as number[] },
    pending = api.rationalTwistings(W, roots, options);
  roots[0] = 1;
  options.transporter.push(1);
  const T = await pending;
  expect(T.simpleRootIndices).toEqual([2, 0]);
  expect(T.generatingRoots).toEqual([2, 0]);
  expect(T.entry(0).subcoset.simpleRootIndices).toEqual([2, 0]);
  expect(Object.isFrozen(T)).toBe(true);
  expect(Object.isFrozen(T.entry(0))).toBe(true);
  expect(T.entry(0).subcoset).toBe(T.entry(0).subcoset);
  const embedded = api.subspets(W, [2, 0]).W,
    paired = await api.rationalTwistings(W, embedded);
  expect(paired.toArray().map((e) => e.word)).toEqual(T.toArray().map((e) => e.word));
  await expect(api.rationalTwistings(W, Array<number>(1))).rejects.toThrow(RangeError);
  await expect(api.rationalTwistings(W, [0], { transporter: Array<number>(1) })).rejects.toThrow(
    RangeError,
  );
  const bad = new api.RootDatum([[1, 0]], [[2, 1]], { rank: 2 }),
    good = new api.RootDatum([[1, 0]], [[2, 0]], { rank: 2 });
  await expect(api.rationalTwistings(good, bad)).rejects.toThrow(/paired|coroot|embedded/);
});
it('transports arbitrary generator frames while retaining the actual Frobenius', async () => {
  const D = new Coxeter('D', 4),
    frame = [2, 0, 3, 1],
    W = new Coxeter(frame.map((i) => frame.map((j) => D.cartan[i][j]))),
    diagram = [1, 3, 2, 0],
    parent = api.spets(
      W.datum,
      frame.map((i) => frame.indexOf(diagram[i])),
    ),
    base = api.spets(D.datum, diagram),
    T = await api.rationalTwistings(parent, [frame.indexOf(2)]),
    reference = await api.rationalTwistings(base, [2]);
  expect(T.size).toBe(reference.size);
  for (const entry of T.entries()) {
    const i = reference.classOf(entry.word.map((s) => frame[s]));
    expect(entry.classSize).toBe(reference.entry(i).classSize);
    expect(entry.order).toBe(reference.entry(i).order);
  }
});

it('rejects malformed JavaScript inputs instead of recognizing an empty set or word', async () => {
  const G = api.rootdatum('gl', 4),
    T = await api.rationalTwistings(G, [0]),
    malformed = 42 as unknown as readonly number[];
  expect(() => T.classOf(malformed)).toThrow(RangeError);
  expect(() => T.classIndex({ kind: 'normalizer', word: malformed })).toThrow(RangeError);
  await expect(api.rationalTwistings(G, malformed)).rejects.toThrow(RangeError);
  await expect(api.rationalTwistings(G, [0], { transporter: malformed })).rejects.toThrow(
    RangeError,
  );
});
