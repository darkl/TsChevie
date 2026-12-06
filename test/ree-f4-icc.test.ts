import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { reeF4CharacterData } from '../src/unipotent/exceptional/ReeF4Characters.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { ReeF4GreenProvider } from '../src/unipotent/exceptional/ReeF4Green.js';
import {
  exactReeICCMatrix,
  verifyReeICCInventory,
  verifyReeICCSeries,
  verifyReeGeneralizedGreen,
  reeNumericCoordinates,
} from './fixtures/verify-ree-f4-icc.ts';

const fixture = readFixture('ree-f4-icc.json', new URL('./fixtures/oracles/ree-f4-icc.json', import.meta.url));

it('pins all seven Ree blocks and preserves every checked ordinary Green coefficient', () => {
  verifyReeICCInventory(fixture);
});

for (const entry of fixture.cases) {
  for (const series of entry.icc) {
    it(`Ree ${entry.frame} roots=${entry.permutation} series=${series.series}: exact P, L, omega, local indices and P^T L P`, () => {
      verifyReeICCSeries(api, entry, series);
    });
  }

  it(`Ree ${entry.frame} roots=${entry.permutation}: all nineteen generalized Green rows in both column conventions`, () => {
    verifyReeGeneralizedGreen(api, entry);
  });
}

it('retains the genuine Suzuki B2 sqrt(Q) transition entry by its geometric local-system labels', () => {
  const uc = api.unipotentClasses(api.rootdatum('2F4'));
  const table = api.iccTable(uc, 2, { exact: true });
  const y = table.localSystems.findIndex(([c, a]) => uc.classes[c].name === 'F4(a2)' && a === 1);
  const x = table.localSystems.findIndex(([c, a]) => uc.classes[c].name === 'F4' && a === 2);
  expect(table.scalar[y][x].toCanonical(8)).toEqual([[1, ['-1', '0', '0', '0']]]);
  expect(reeNumericCoordinates(api, table.specialize(8).scalar[y][x])).toEqual([
    '0',
    '-2',
    '0',
    '2',
  ]);
  expect(() => table.specialize(8).scalar[y][x].toBigInt()).toThrow(RangeError);
  expect(() => api.iccTable(uc, 2)).toThrow(/exact/);
});

it('computes every Ree ICC block independently of Green row transforms and actual values', () => {
  const blocked = (): never => {
    throw new Error('Unexpected value-row construction');
  };
  const boundaries = [
    vi.spyOn(kernel, 'transformGreenRows').mockImplementation(blocked),
    vi.spyOn(ReeF4GreenProvider.prototype, 'exactTable').mockImplementation(blocked),
  ];
  try {
    const uc = new api.UnipotentClasses(api.rootdatum('2F4'));
    for (let i = 0; i < 7; i++) {
      expect(api.iccTable(uc, i, { exact: true }).localSystems.length).toBe(
        [11, 1, 3, 1, 1, 1, 1][i],
      );
    }
    for (const boundary of boundaries) {
      expect(boundary).not.toHaveBeenCalled();
    }
  } finally {
    vi.restoreAllMocks();
  }
});

it('shares all exact factors between ICC and generalized Green construction', () => {
  const factor = vi.spyOn(kernel, 'greenFactorization');
  try {
    const uc = new api.UnipotentClasses(api.rootdatum('2F4'));
    for (let i = 0; i < 7; i++) {
      api.iccTable(uc, i, { exact: true });
    }
    const count = factor.mock.calls.length;
    expect(api.greenTable(uc, { exact: true }).scalar).toHaveLength(19);
    expect(factor.mock.calls).toHaveLength(count);
  } finally {
    vi.restoreAllMocks();
  }
});

it('keeps exact and rational ICC caches distinct and preserves classical rational callers', () => {
  const G = api.rootdatum('gl', 4);
  const rational = api.iccTable(G);
  const exact = api.iccTable(G, 0, { exact: true });
  expect(exact).not.toBe(rational);
  expect(exact).toBe(api.iccTable(G, 0, { exact: true }));
  for (const key of ['scalar', 'L', 'omega'] as const) {
    exactReeICCMatrix(api, exact[key], rational[key]);
  }
  expect(rational.specialize(2).scalar[0][1]).toBe(7n);
  expect(exact.specialize(2).scalar[0][1].toBigInt()).toBe(7n);
});

it('validates Ree fields and series while retaining the same seven-block catalog', () => {
  const G = api.rootdatum('2F4');
  const plain = api.iccTable(G, 2, { exact: true });
  const selected = api.iccTable(G, 2, { exact: true, fieldSize: 8 });
  expect(selected.fieldBranch).toBe(8n);
  expect(selected.scalar.map((row) => row.map((value) => value.toCanonical(8)))).toEqual(
    plain.scalar.map((row) => row.map((value) => value.toCanonical(8))),
  );
  expect(selected.specialize(32).fieldSize).toBe(32n);
  for (const series of [-1, 7, 0.5]) {
    expect(() => api.iccTable(G, series, { exact: true })).toThrow(RangeError);
  }
  for (const Q of [4, 16, 3]) {
    expect(() => api.iccTable(G, 0, { exact: true, fieldSize: Q })).toThrow(RangeError);
  }
});

it('matches each relative coset character norm and integral torus determinant to the pinned oracle', () => {
  const root2 = api.CyclotomicNumber.rootOfUnity(8).sub(api.CyclotomicNumber.rootOfUnity(8, 3));
  for (const expected of fixture.weyl) {
    const actual = reeF4CharacterData(expected.rank);
    expect(String(actual.order)).toBe(expected.order);
    expect(actual.classWords).toEqual(expected.classWords);
    expect(actual.iccCharacterNames).toEqual(expected.characterNames);
    expect(actual.classSizes.map(String)).toEqual(expected.classSizes);
    expect(actual.torusDeterminants.map(canonicalPolynomial)).toEqual(expected.torusDeterminants);
    for (const [i, row] of actual.characters.entries()) {
      let scale = api.CyclotomicNumber.of(1);
      if (actual.characterNorms[i] === 2n) {
        scale = root2;
      }
      expect(row.map((value) => scale.mul(value).toCanonical(8))).toEqual(expected.characters[i]);
      for (const [j, other] of actual.characters.entries()) {
        const inner =
          row.reduce((sum, value, c) => sum + value * other[c] * actual.classSizes[c], 0n) *
          actual.characterNorms[i];
        let norm = 0n;
        if (i === j) {
          norm = actual.order;
        }
        expect(inner).toBe(norm);
      }
    }
  }
  expect(() => reeF4CharacterData(1)).toThrow(RangeError);
});
