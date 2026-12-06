import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as values from '../src/unipotent/type-a/TypeAValues.js';
import { CyclicTypeAValues } from '../src/unipotent/type-a/CyclicTypeAValues.js';
import { typeAProvider } from '../src/unipotent/type-a/TypeAProvider.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import {
  verifyICCCenterInventory,
  verifyICCCenterSeries,
} from './fixtures/verify-icc-split-a-center.ts';

const fixture = readFixture('icc-split-a-center.json', new URL('./fixtures/oracles/icc-split-a-center.json', import.meta.url));
it('pins complete exact split-A center ICC matrices and source series metadata', () =>
  verifyICCCenterInventory(fixture));

// Request the nonprincipal A1 block before either reduced degree has a cache.
it('shares the relative factorization with cyclic Green values in both request orders', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green row transform blocked');
  });
  const allValues = vi.spyOn(values, 'typeAValueData').mockImplementation(() => {
    throw new Error('Value construction blocked');
  });
  const cyclic = vi.spyOn(CyclicTypeAValues.prototype, 'exactTable').mockImplementation(() => {
    throw new Error('Cyclic value construction blocked');
  });
  try {
    const group = api.rootdatum('slmod', 4, 2);
    const t = api.iccTable(group, 1);
    expect(t.scalar[0][1].equals(api.q)).toBe(true);
    expect(solve).toHaveBeenCalledTimes(1);
    api.iccTable(api.rootdatum('sl', 4), 1);
    expect(solve).toHaveBeenCalledTimes(1);
    transform.mockRestore();
    allValues.mockRestore();
    cyclic.mockRestore();
    api.greenTable(group, { exact: true, fieldSize: 5 });
    expect(solve).toHaveBeenCalledTimes(2);
    const sl6 = api.rootdatum('sl', 6);
    api.greenTable(sl6, { exact: true, fieldSize: 7 });
    const count = solve.mock.calls.length;
    api.iccTable(sl6, 1);
    api.iccTable(sl6, 2);
    expect(solve).toHaveBeenCalledTimes(count);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.cases) {
  for (const series of entry.series) {
    it(
      `${entry.family}${entry.parameters} p=${entry.characteristic} series ${series.series}: full exact ICC matrices and labels`,
      () => verifyICCCenterSeries(api, entry, series),
      60000,
    );
  }
}

it('pins the SL4/mu2 A1 transition, stored pairing and actual support dimensions', () => {
  const t = api.iccTable(api.rootdatum('slmod', 4, 2), 1);
  expect(t.relativeRank).toBe(1);
  expect(t.levi).toEqual([0, 2]);
  expect(t.dimBu).toEqual([2, 0]);
  expect(t.localSystems).toEqual([
    [2, 0],
    [4, 0],
  ]);
  expect(t.rowNames).toEqual(['22^(11)', '4^(11)']);
  expect(t.columnNames).toEqual(['11', '2']);
  expect(t.scalar.map((r) => r.map(canonicalPolynomial))).toEqual(
    [
      [1, api.q],
      [0, 1],
    ].map((r) => r.map(canonicalPolynomial)),
  );
  expect(t.L[0][0].equals(api.q)).toBe(true);
  expect(t.L[1][1].equals(api.q.pow(3).mul(api.q.pow(2).sub(1)))).toBe(true);
  expect(t.omega.map((r) => r.map(canonicalPolynomial))).toEqual(
    [
      [api.q, api.q.pow(2)],
      [api.q.pow(2), api.q.pow(5)],
    ].map((r) => r.map(canonicalPolynomial)),
  );
});

it('retains both SL3 cuspidal characters and removes the defining-prime central part', () => {
  const G = api.rootdatum('sl', 3);
  expect(api.iccTable(G).seriesCount).toBe(3);
  for (const index of [1, 2]) {
    const t = api.iccTable(G, index);
    expect(t.centralCharacter).toEqual([{ order: 3, exponent: index }]);
    expect(t.localSystems).toEqual([[2, index]]);
    expect(t.scalar[0][0].equals(1)).toBe(true);
    expect(t.L[0][0].equals(api.q)).toBe(true);
  }
  expect(api.iccTable(api.unipotentClasses(G, 3)).seriesCount).toBe(1);
  expect(() => api.iccTable(api.unipotentClasses(G, 3), 1)).toThrow(/series/);
  const quotient = api.rootdatum('slmod', 4, 2);
  expect(api.iccTable(quotient).localSystems[2]).toEqual([2, 1]);
  expect(api.iccTable(api.unipotentClasses(quotient, 2)).localSystems[2]).toEqual([2, 0]);
  expect(() => api.iccTable(api.unipotentClasses(quotient, 2), 1)).toThrow(/series/);
});

it('uses source prime-power divisor indices while sharing their relative blocks', () => {
  const G = api.rootdatum('sl', 12);
  const selected = Array.from({ length: 11 }, (_, i) => api.iccTable(G, i + 1));
  expect(selected[0].seriesCount).toBe(12);
  expect(selected.map((t) => t.centralCharacter[0].order)).toEqual([
    2, 4, 4, 3, 3, 6, 6, 12, 12, 12, 12,
  ]);
  expect(selected[1].scalar).toBe(selected[2].scalar);
  expect(selected[3].L).toBe(selected[4].L);
  expect(selected[1].centralCharacter).not.toEqual(selected[2].centralCharacter);
});

it('checks full-group class sizes against the stored nonprincipal pairing normalization', () => {
  const G = api.rootdatum('slmod', 4, 2);
  const t = api.iccTable(G, 1);
  const principal = api.iccTable(G);
  const q = api.q;
  const scale = q.pow(3).sub(1).mul(q.pow(4).sub(1));
  expect(t.L[0][0].equals(q)).toBe(true);
  expect(t.L[1][1].equals(q.pow(3).mul(q.pow(2).sub(1)))).toBe(true);
  expect(principal.L[2][2].equals(q.mul(scale))).toBe(true);
  expect(principal.L[4][4].equals(q.pow(3).mul(q.pow(2).sub(1)).mul(scale))).toBe(true);
});

it('specializes only Frobenius-stable central characters and retains the selected class record', () => {
  const G = api.rootdatum('sl', 3);
  const t = api.iccTable(G, 1);
  for (const Q of [4, 7, 13]) {
    expect(t.specialize(Q).L[0][0]).toBe(BigInt(Q));
    expect(t.specialize(Q).centralCharacter).toBe(t.centralCharacter);
  }
  for (const Q of [2, 3, 5, 9]) {
    expect(() => t.specialize(Q)).toThrow(/Frobenius-stable/);
  }
  const fixed = api.iccTable(api.unipotentClasses(G, 2), 1);
  expect(fixed.specialize(4).characteristic).toBe(2);
  expect(() => fixed.specialize(7)).toThrow(/characteristic/);
  const generic = api.iccTable(api.rootdatum('slmod', 4, 2));
  const characteristicTwo = generic.specialize(2);
  expect(characteristicTwo.uc).toBe(generic.uc);
  expect(characteristicTwo.uc.characteristic).toBe(0);
  expect(characteristicTwo.localSystems[2]).toEqual([2, 1]);
  expect(api.iccTable(api.unipotentClasses(generic.group, 2)).localSystems[2]).toEqual([2, 0]);
});

it('preserves value-row labels and label-only laziness at composite center order', () => {
  const blocked = vi.spyOn(values, 'typeAValueData').mockImplementation(() => {
    throw new Error('Values blocked');
  });
  try {
    const provider = typeAProvider(api.rootdatum('sl', 12), 0).valueProvider({
      q: 13n,
      characteristic: 13,
      exponent: 1,
    });
    const labels = [
      ...new Set(
        provider.greenRowNames.map((name) => {
          if (name.startsWith('order')) {
            return name.split(':')[0];
          }
          return 'principal';
        }),
      ),
    ];
    expect(labels).toEqual([
      'principal',
      'order2^1',
      'order3^1',
      'order3^2',
      'order4^1',
      'order4^3',
      'order6^1',
      'order6^5',
      'order12^1',
      'order12^5',
      'order12^7',
      'order12^11',
    ]);
    expect(blocked).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('specializes higher cyclic orders from the checked monomial cuspidal pairings', () => {
  for (const [n, series, order, Q, power] of [
    [5, 1, 5, 11, 6],
    [9, 3, 9, 19, 28],
    [10, 6, 10, 11, 36],
  ] as const) {
    const t = api.iccTable(api.rootdatum('sl', n), series);
    expect(t.centralCharacter[0].order).toBe(order);
    expect(t.L[0][0].equals(api.q.pow(power))).toBe(true);
    expect(t.specialize(Q).L[0][0]).toBe(BigInt(Q) ** BigInt(power));
  }
});
