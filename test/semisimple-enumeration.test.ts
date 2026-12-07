import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { semisimpleRationalFixture } from './fixtures/verify-semisimple-rational.ts';
import {
  semisimpleEnumerationFixture,
  verifySemisimpleEnumerationCase,
} from './fixtures/verify-semisimple-enumeration.ts';

function factorial(n: number): bigint {
  let result = 1n;
  for (let i = 2; i <= n; i++) {
    result *= BigInt(i);
  }
  return result;
}

function permutationCentralizer(partition: readonly number[]): bigint {
  const multiplicities = new Map<number, number>();
  for (const part of partition) {
    multiplicities.set(part, (multiplicities.get(part) ?? 0) + 1);
  }
  let result = 1n;
  for (const [part, count] of multiplicities) {
    result *= BigInt(part) ** BigInt(count) * factorial(count);
  }
  return result;
}

describe('finite-field semisimple class enumeration', () => {
  for (const c of semisimpleEnumerationFixture().cases) {
    it(`matches all independent ${c.name} counts and rational spectral identities`, () => {
      verifySemisimpleEnumerationCase(api, c);
    });
  }

  it('preserves both rational involutions in PGL2(F3)', () => {
    const W = api.rootdatum('pgl', 2);
    const result = api.semisimpleClasses(W, 3);
    const involutions = result.classes.filter((cl) => cl.element.order === 2n);
    expect(result.geometricClasses).toHaveLength(3);
    expect(result.classes).toHaveLength(4);
    expect(involutions).toHaveLength(2);
    expect(new Set(involutions.map((cl) => cl.geometricIndex)).size).toBe(1);
    expect(involutions.map((cl) => cl.rationalClass.centralizerOrder).sort()).toEqual([4n, 8n]);
    expect(new Set(involutions.map((cl) => cl.label)).size).toBe(2);
  });

  it('lists the PGL3(F4) C3 orbit once geometrically and three times rationally', () => {
    const W = api.rootdatum('pgl', 3);
    const result = api.semisimpleClasses(W, 4);
    const index = result.geometricClasses.findIndex(
      (cl) => cl.centralizer.componentGroupOrder === 3n,
    );
    expect(index).toBeGreaterThanOrEqual(0);
    const classes = result.classes.filter((cl) => cl.geometricIndex === index);
    expect(classes).toHaveLength(3);
    expect(new Set(classes.map((cl) => cl.label)).size).toBe(3);
    expect(classes.map((cl) => cl.rationalClass.centralizerOrder).sort()).toEqual([27n, 63n, 63n]);
    expect(result.geometricClasses).toHaveLength(16);
    expect(result.classes).toHaveLength(18);
  });

  it('agrees with all odd-order cycle types in Sp4(2) = S6', () => {
    const result = api.semisimpleClasses(api.rootdatum('sp', 4), 2);
    const partitions = [
      [1, 1, 1, 1, 1, 1],
      [3, 1, 1, 1],
      [3, 3],
      [5, 1],
    ];
    const expected = partitions.map((partition) => ({
      order: BigInt(Math.max(...partition)),
      centralizer: permutationCentralizer(partition),
    }));
    const pairs = result.classes.map((cl) => ({
      order: cl.element.order,
      centralizer: cl.rationalClass.centralizerOrder,
    }));
    const key = (pair: { readonly order: bigint; readonly centralizer: bigint }): string =>
      `${pair.order}:${pair.centralizer}`;
    expect(pairs.map(key).sort()).toEqual(expected.map(key).sort());
    expect(result.geometricClasses).toHaveLength(4);
  });

  it('retains the five SL4(F3) torus Smith structures from the public CHEVIE example', () => {
    const result = api.semisimpleClasses(api.rootdatum('sl', 4), 3);
    const structures = result.tori.map((torus) => torus.invariants.map(String).join(',')).sort();
    expect(structures).toEqual(['2,2,2', '2,8', '26', '4,8', '40'].sort());
    expect(result.classes).toHaveLength(27);
    expect(result.geometricClasses).toHaveLength(27);
  });

  it('handles empty root data and a large exact central Frobenius shear', () => {
    const trivial = api.semisimpleClasses(api.torus(0), 3);
    expect(trivial.classes).toHaveLength(1);
    expect(trivial.classes[0].element.toJSON()).toEqual([]);
    expect(trivial.classes[0].rationalClass.centralizerOrder).toBe(1n);

    const ambient = api.torus([
      [1, 2 ** 52],
      [0, -1],
    ]);
    const result = api.semisimpleClasses(ambient, 3);
    expect(result.classes).toHaveLength(8);
    expect(result.tori[0].invariants).toEqual([2n, 4n]);
    for (const cl of result.classes) {
      expect(cl.element.pullback(ambient.F).pow(3).equals(cl.element)).toBe(true);
      expect(cl.rationalClass.centralizerOrder).toBe(8n);
    }
  });

  it('freezes labels and retains the actual datum and complete unitary Frobenius', () => {
    const ambient = api.rootdatum('u', 2);
    const result = api.semisimpleClasses(ambient, 3n);
    expect(result.ambient).toBe(ambient);
    expect(result.W).toBe(ambient.W);
    expect(result.fieldSize).toBe(3n);
    expect(new Set(result.classes.map((cl) => cl.label)).size).toBe(result.classes.length);
    for (const value of [
      result,
      result.classes,
      result.geometricClasses,
      result.tori,
      ...result.classes,
      ...result.tori,
      ...result.tori.map((torus) => torus.invariants),
    ]) {
      expect(Object.isFrozen(value)).toBe(true);
    }
    expect(api.semisimpleClasses(ambient, 3).classes.map((cl) => cl.label)).toEqual(
      result.classes.map((cl) => cl.label),
    );
  });

  it('keeps exceptional isogenies outside the ordinary Frobenius input boundary', () => {
    // @ts-expect-error Ree uses a separate Frobenius-isogeny type.
    expect(() => api.semisimpleClasses(api.rootdatum('2F4'), 2)).toThrow(/ordinary root-datum/);
  });

  it('checks finite-field and enumeration budgets without returning partial catalogs', () => {
    const W = api.rootdatum('pgl', 2);
    for (const q of [0, 1, 6, 2.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => api.semisimpleClasses(W, q)).toThrow(RangeError);
    }
    for (const value of [0, -1, 0.5, Infinity]) {
      expect(() => api.semisimpleClasses(W, 3, { maximumElements: value })).toThrow(RangeError);
      expect(() => api.semisimpleClasses(W, 3, { maximumPoints: value })).toThrow(RangeError);
      expect(() => api.semisimpleClasses(W, 3, { maximumCandidates: value })).toThrow(RangeError);
    }
    expect(() => api.semisimpleClasses(api.coxgroup('A', 8), 2)).toThrow(/enumeration limit/);
    expect(() => api.semisimpleClasses(W, 3, { maximumPoints: 5 })).toThrow(
      /torus point enumeration limit/,
    );
    expect(api.semisimpleClasses(W, 3, { maximumPoints: 6 }).classes).toHaveLength(4);
  });
});

describe('enumerated classes retain pinned native centralizer coefficients', () => {
  const names = new Set(['PGL4-F3', 'SO4-F3', 'D4-F3', '3D4-identity-F2']);
  for (const c of semisimpleRationalFixture().cases.filter((item) => names.has(item.name))) {
    it(`retains every ${c.name} rational form and exact order polynomial`, () => {
      const W = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
      const ambient = new api.RootDatumCoset(W, c.ambientFrobenius);
      const coordinates = c.coordinates.map((x) => {
        const [n, d = '1'] = x.split('/');
        return new api.Rational(BigInt(n), BigInt(d));
      });
      const members = api.orbit(W, api.ss(W, coordinates));
      const result = api.semisimpleClasses(ambient, c.fieldSize);
      const geometric = result.geometricClasses.filter((cl) =>
        members.some((s) => s.equals(cl.element)),
      );
      expect(geometric).toHaveLength(1);
      const actual = geometric[0].classes
        .map((cl) => JSON.stringify(canonicalPolynomial(cl.centralizerOrderPolynomial)))
        .sort();
      const expected = c.classes.map((cl) => JSON.stringify(cl.centralizerOrderPolynomial)).sort();
      expect(actual).toEqual(expected);
    });
  }
});
