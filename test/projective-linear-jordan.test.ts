import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import { multiply } from '../src/algebra/Matrix.js';
import {
  projectiveJordanCounts,
  projectiveJordanProfileKey,
} from './fixtures/projective-jordan-orbits.ts';
import {
  verifyProjectiveJordanDescent,
  verifyProjectiveJordanFrobenius,
} from './fixtures/verify-projective-linear-jordan.ts';
import { canonicalPolynomial } from './fixtures/canonical.ts';

it('uses the decorated stabilizer when a component swaps unequal unipotent partitions', () =>
  verifyProjectiveJordanDescent(api));
it('retains the Frobenius exchange on a repeated nonsplit primary', () =>
  verifyProjectiveJordanFrobenius(api));

it('counts every decorated scalar stratum and centralizer by independent rational Jordan classes', () => {
  for (const q of [2, 3, 4, 5]) {
    let maximum = 5;
    if (q <= 3) {
      maximum = 6;
    }
    for (let n = 1; n <= maximum; n++) {
      const oracle = projectiveJordanCounts(n, q);
      const catalog = api.projectiveLinearClassTypes(api.rootdatum('pgl', n), { scope: 'all' });
      const observed = new Map<string, bigint>();
      let elements = 0n;
      for (const info of catalog.classTypes) {
        const key = projectiveJordanProfileKey(info.profile.primary, info.profile.scalarOrder);
        expect(info.classMultiplicity.evaluate(q).toBigInt(), n + ' ' + q + ' ' + key).toBe(
          oracle.counts.get(key) ?? 0n,
        );
        expect(info.classExists(q)).toBe(oracle.counts.has(key));
      }
      for (const info of catalog.specialize(q)) {
        const key = projectiveJordanProfileKey(info.profile.primary, info.profile.scalarOrder);
        observed.set(key, info.classMultiplicity);
        expect(info.centralizerOrder, key).toBe(oracle.centralizers.get(key));
        elements += info.classMultiplicity * info.classSize;
      }
      expect(observed).toEqual(oracle.counts);
      expect(elements).toBe(catalog.groupOrder.evaluate(q).toBigInt());
      expect(catalog.classCount(q)).toBe(
        [...oracle.counts.values()].reduce((sum, c) => sum + c, 0n),
      );
    }
  }
});

it('has exact full-class totals while retaining the regular default', () => {
  const G = api.rootdatum('pgl', 2);
  expect(api.projectiveLinearClassTypes(G).scope).toBe('regular');
  expect(api.projectiveLinearClassTypes(G, { scope: 'regular' }).classCount(3)).toBe(3n);
  const all = api.projectiveLinearClassTypes(G, { scope: 'all' });
  expect(canonicalPolynomial(all.classCountFormula.terms[0].polynomial)).toEqual([
    [0, '1', '0'],
    [1, '1', '0'],
  ]);
  expect(all.classCountFormula.terms[1].order).toBe(2);
  expect(canonicalPolynomial(all.classCountFormula.terms[1].polynomial)).toEqual([[0, '1', '0']]);
  expect(all.classCount(3)).toBe(5n);
  expect(
    [...all.specialize(3)].map((c) => c.centralizerOrder).sort((a, b) => Number(a - b)),
  ).toEqual([3n, 4n, 4n, 8n, 24n]);
  const three = api.projectiveLinearClassTypes(api.rootdatum('pgl', 3), { scope: 'all' });
  expect(three.classCount(2)).toBe(6n);
  expect(three.classCount(4)).toBe(22n);
  expect(
    three.classCountFormula.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
  ).toEqual([
    [
      1,
      [
        [1, '1', '0'],
        [2, '1', '0'],
      ],
    ],
    [3, [[0, '2', '0']]],
  ]);
});

it('computes totals without enumerating profiles or constructing Green tables', () => {
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  try {
    const all = api.projectiveLinearClassTypes(api.rootdatum('pgl', 8), { scope: 'all' });
    expect(all.classCount(2) > 0n).toBe(true);
    expect(profiles).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('uses the full lattice action on the connected semisimple centralizer', () => {
  const all = api.projectiveLinearClassTypes(api.rootdatum('pgl', 4), { scope: 'all' });
  const info = all.classInfo({ primary: [{ degree: 2, partition: [2] }], scalarOrder: 1 });
  const r = info.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8) },
  });
  expect(multiply(r.connectedCentralizer.W.simpleroots, r.connectedCentralizer.F)).toEqual(
    [...r.connectedCentralizer.W.simpleroots].reverse(),
  );
  expect(info.isSemisimple).toBe(false);
  expect(
    all.classInfo({ primary: [{ degree: 2, partition: [1, 1] }], scalarOrder: 1 }).isSemisimple,
  ).toBe(true);
  expect(() => api.projectiveLinearClassTypes(all.group).classInfo(info.profile)).toThrow(
    /regular/,
  );
});
