import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import { multiply } from '../src/algebra/Matrix.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { projectiveJordanProfileKey } from './fixtures/projective-jordan-orbits.ts';
import { projectiveUnitaryJordanCounts } from './fixtures/projective-unitary-jordan-orbits.ts';
import {
  verifyProjectiveUnitaryJordanDescent,
  verifyProjectiveUnitaryJordanFrobenius,
} from './fixtures/verify-projective-unitary-jordan.ts';

it('uses the decorated norm-one stabilizer for the full projective centralizer', () =>
  verifyProjectiveUnitaryJordanDescent(api));
it('preserves inverse Frobenius on repeated odd and even primary blocks', () =>
  verifyProjectiveUnitaryJordanFrobenius(api));

it('counts decorated scalar orbits independently and exhausts the full group by class sizes', () => {
  for (const q of [2, 3, 4, 5]) {
    let maximum = 5;
    if (q <= 3) {
      maximum = 6;
    }
    for (let n = 1; n <= maximum; n++) {
      const expected = projectiveUnitaryJordanCounts(n, q);
      const catalog = api.projectiveUnitaryClassTypes(api.rootdatum('psu', n), { scope: 'all' });
      const observed = new Map<string, bigint>();
      let elements = 0n;
      for (const info of catalog.classTypes) {
        const key = projectiveJordanProfileKey(info.profile.primary, info.profile.scalarOrder);
        expect(info.classMultiplicity.evaluate(q).toBigInt(), n + ' ' + q + ' ' + key).toBe(
          expected.counts.get(key) ?? 0n,
        );
        expect(info.classExists(q)).toBe(expected.counts.has(key));
      }
      for (const info of catalog.specialize(q)) {
        const key = projectiveJordanProfileKey(info.profile.primary, info.profile.scalarOrder);
        observed.set(key, info.classMultiplicity);
        expect(info.centralizerOrder, key).toBe(expected.centralizers.get(key));
        elements += info.classMultiplicity * info.classSize;
      }
      expect(observed).toEqual(expected.counts);
      expect(catalog.classCount(q)).toBe([...expected.counts.values()].reduce((s, c) => s + c, 0n));
      expect(elements).toBe(catalog.groupOrder.evaluate(q).toBigInt());
    }
  }
});

it('keeps regular defaults and q-symbolic full totals without visiting the profiles', () => {
  const G = api.rootdatum('psu', 2);
  expect(api.projectiveUnitaryClassTypes(G).scope).toBe('regular');
  expect(api.projectiveUnitaryClassTypes(G, { scope: 'regular' }).scope).toBe('regular');
  const all = api.projectiveUnitaryClassTypes(G, { scope: 'all' });
  expect(all.scope).toBe('all');
  expect(
    all.classCountFormula.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
  ).toEqual([
    [
      1,
      [
        [0, '1', '0'],
        [1, '1', '0'],
      ],
    ],
    [2, [[0, '1', '0']]],
  ]);
  expect(all.classCount(3)).toBe(5n);
  const three = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 3), { scope: 'all' });
  expect(
    three.classCountFormula.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
  ).toEqual([
    [
      1,
      [
        [0, '2', '0'],
        [1, '1', '0'],
        [2, '1', '0'],
      ],
    ],
    [3, [[0, '2', '0']]],
  ]);
  expect(three.classCount(2)).toBe(10n);
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  try {
    expect(
      api.projectiveUnitaryClassTypes(api.rootdatum('psu', 9), { scope: 'all' }).classCount(3) > 0n,
    ).toBe(true);
    expect(profiles).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('retains the complete embedded Frobenius on the quadratic mixed primary', () => {
  const all = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 4), { scope: 'all' });
  const r = all
    .classInfo({ primary: [{ degree: 2, partition: [2] }], scalarOrder: 2 })
    .rationalRepresentative({
      fieldSize: 3,
      eigenvalues: { x1: new api.Rational(1, 8) },
    });
  const roots = r.connectedCentralizer.W.simpleroots;
  expect(multiply(roots, r.connectedCentralizer.inputF)).toEqual(
    [...roots].reverse().map((row) => row.map((x) => 0 - x)),
  );
  expect(multiply(roots, r.connectedCentralizer.F)).toEqual([...roots].reverse());
  expect(Object.isFrozen(r.unipotentPartitions)).toBe(true);
  expect(r.unipotentPartitions.every(Object.isFrozen)).toBe(true);
  const profile = { primary: [{ degree: 2, partition: [1, 1] }], scalarOrder: 2 };
  expect(all.classInfo(profile).isSemisimple).toBe(true);
  expect(() => api.projectiveUnitaryClassTypes(all.coset).classInfo(profile)).toThrow(/regular/);
  expect('expression' in all).toBe(false);
});
