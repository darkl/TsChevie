import { describe, expect, it } from 'vitest';
import {
  Rational,
  RootDatum,
  centralizer,
  coxgroup,
  orbit,
  rootdatum,
  ss,
  torus,
  weylTransporter,
} from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { composePermutation, enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';

describe('semisimple exact arithmetic and ownership', () => {
  it('normalizes phases and retains orders larger than safe numeric integers', () => {
    const W = torus(2);
    const denominator = 2n ** 76n + 1n;
    const s = ss(W, [new Rational(-1n, denominator), new Rational(7, -6)]);
    expect(s.toJSON()).toEqual([`${denominator - 1n}/${denominator}`, '5/6']);
    expect(s.order).toBe(6n * denominator);
    expect(s.mul(s.inverse()).equals(ss(W))).toBe(true);
    expect(s.pow(s.order).equals(ss(W))).toBe(true);
    expect(s.pow(-3).equals(s.inverse().pow(3))).toBe(true);
    expect(s.evaluate([denominator, 6n]).toString()).toBe('0');
    expect(
      s
        .pullback([
          [denominator, 0n],
          [0n, 6n],
        ])
        .equals(ss(W)),
    ).toBe(true);
    expect(JSON.stringify(s)).toBe(JSON.stringify(s.toJSON()));
  });

  it('retains central directions in integral endomorphisms and Weyl pullbacks', () => {
    const W = rootdatum('gl', 3);
    const s = ss(W, [new Rational(1, 3), new Rational(1, 4), new Rational(1, 5)]);
    const first = [0, 1];
    const second = [0];
    expect(s.act([...first, ...second]).equals(s.act(second).act(first))).toBe(true);
    expect(s.act([0, 1]).equals(s.act([1, 0]))).toBe(false);
    expect(s.pow(0).equals(ss(W))).toBe(true);
    expect(s.evaluate([1, 1, 1]).toString()).toBe(s.act([0, 1]).evaluate([1, 1, 1]).toString());
    expect(Object.isFrozen(s)).toBe(true);
    expect(Object.isFrozen(s.coordinates)).toBe(true);
  });

  it('distinguishes datum owners and nonconjugate points', () => {
    const W = coxgroup('A', 1);
    const sameCartan = coxgroup('A', 1);
    const identity = ss(W);
    const other = ss(sameCartan);
    expect(identity.equals(other)).toBe(false);
    expect(() => identity.mul(other)).toThrow(RangeError);
    expect(() => orbit(W, other)).toThrow(RangeError);
    expect(() => centralizer(W, other)).toThrow(RangeError);
    expect(() => weylTransporter(W, identity, other)).toThrow(RangeError);
    expect(weylTransporter(W, identity, ss(W, [new Rational(1, 3)]))).toBeUndefined();
    expect(weylTransporter(W, identity, identity)).toEqual([]);
  });

  it('returns a discovered transporter before exploring unrelated orbit branches', () => {
    const W = rootdatum('sl', 3);
    const s = ss(W, [new Rational(1, 3), new Rational(1, 3)]);
    const target = s.act([0]);
    expect(weylTransporter(W, s, target, { maximumElements: 2 })).toEqual([0]);
    expect(() => orbit(W, s, { maximumElements: 2 })).toThrow(/enumeration limit/);
  });

  it('rejects invalid lengths, integral inputs, words and resource budgets', () => {
    const W = coxgroup('A', 2);
    const s = ss(W, [new Rational(1, 3), 0]);
    expect(() => ss(W, [0])).toThrow(RangeError);
    expect(() => ss(W, [0.5, 0])).toThrow(RangeError);
    expect(() => s.pow(0.5)).toThrow(RangeError);
    expect(() => s.evaluate([1])).toThrow(RangeError);
    expect(() => s.evaluate([0.5, 1])).toThrow(RangeError);
    expect(() => s.pullback([[1, 0]])).toThrow(RangeError);
    expect(() =>
      s.pullback([
        [1, 0],
        [0, 0.5],
      ]),
    ).toThrow(RangeError);
    expect(() => s.act([-1])).toThrow(RangeError);
    expect(() => s.act([2])).toThrow(RangeError);
    expect(() => s.act([0.5])).toThrow(RangeError);
    for (const maximumElements of [0, -1, 0.5, Infinity]) {
      expect(() => orbit(W, s, { maximumElements })).toThrow(RangeError);
      expect(() => weylTransporter(W, s, s, { maximumElements })).toThrow(RangeError);
    }
    expect(() => orbit(W, s, { maximumElements: 1 })).toThrow(/enumeration limit/);
    expect(() => weylTransporter(W, s, ss(W), { maximumElements: 1 })).toThrow(/enumeration limit/);
    expect(() => centralizer(W, s, { maximumComponents: 0 })).toThrow(RangeError);
    expect(() => centralizer(W, s, { maximumComponents: 2 })).toThrow(
      /component enumeration limit/,
    );
  });
});

describe('uniform alcove and lattice descent', () => {
  it('computes a torus centralizer with C10 components without enumerating S10', () => {
    const W = coxgroup('A', 9);
    const s = ss(W, Array<Rational>(9).fill(new Rational(1, 10)));
    expect(W.orderBigInt).toBe(3628800n);
    const C = centralizer(W, s, { maximumComponents: 10 });
    expect(C.connected.rank).toBe(9);
    expect(C.connected.semisimpleRank).toBe(0);
    expect(C.componentGroupOrder).toBe(10n);
    expect(C.componentRepresentatives.every((r) => s.act(r.word).equals(s))).toBe(true);
    expect(orbit(W, ss(W), { maximumElements: 1 })).toHaveLength(1);
    expect(() => centralizer(W, s, { maximumComponents: 9 })).toThrow(
      /component enumeration limit/,
    );
  });

  it('transports the embedded roots and full component matrices through a large lattice shear', () => {
    const W = coxgroup('A', 3);
    const basis = [
      [1, 1000000, 1000],
      [0, 1, 0],
      [0, 0, 1],
    ];
    const inverse = integerInverse(basis);
    const changed = new RootDatum(
      multiply(W.simpleroots, basis),
      multiply(W.simplecoroots, transpose(inverse)),
    );
    const s = ss(W, [0, new Rational(1, 2), 0]);
    const C = centralizer(W, s);
    const transformed = centralizer(changed, ss(changed, s.pullback(inverse).coordinates));
    expect(transformed.simpleRootIndices).toEqual(C.simpleRootIndices);
    expect(transformed.rootInclusion).toEqual(C.rootInclusion);
    expect(transformed.connected.simpleroots).toEqual(multiply(C.connected.simpleroots, basis));
    expect(transformed.connected.simplecoroots).toEqual(
      multiply(C.connected.simplecoroots, transpose(inverse)),
    );
    const expected = C.componentRepresentatives
      .map((r) => multiply(multiply(inverse, r.matrix), basis))
      .sort();
    expect(transformed.componentRepresentatives.map((r) => r.matrix).sort()).toEqual(expected);
  });

  it('agrees with independent small Weyl-stabilizer enumeration across paired forms', () => {
    const groups = [
      coxgroup('A', 3),
      rootdatum('sl', 4),
      coxgroup('B', 3),
      rootdatum('spin', 7),
      rootdatum('sp', 6),
      coxgroup('G', 2),
      rootdatum('so', 4),
    ];
    for (const W of groups) {
      const group = enumerateWeylGroup(W);
      for (const denominator of [2, 3, 4]) {
        const s = ss(
          W,
          Array.from({ length: W.rank }, (_, i) => new Rational(i + 1, denominator)),
        );
        const stabilizer = group.elements.filter((w) => s.act(w.word).equals(s));
        const C = centralizer(W, s);
        expect(C.weylGroupOrder).toBe(BigInt(stabilizer.length));
        const components = new Set(
          C.componentRepresentatives.map((r) => r.rootPermutation.join(',')),
        );
        for (const a of C.componentRepresentatives) {
          for (const b of C.componentRepresentatives) {
            expect(
              components.has(composePermutation(a.rootPermutation, b.rootPermutation).join(',')),
            ).toBe(true);
          }
        }
        expect(Object.isFrozen(C)).toBe(true);
        expect(Object.isFrozen(C.componentRepresentatives)).toBe(true);
      }
    }
  });
});
