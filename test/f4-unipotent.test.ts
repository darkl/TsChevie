import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as weyl from '../src/unipotent/exceptional/F4Characters.js';
import { F4UnipotentFamily } from '../src/unipotent/exceptional/F4Provider.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import {
  verifyF4UnipotentInventory,
  verifyF4CharacterCase,
  verifyF4ValueCase,
  verifyF4Geck,
} from './fixtures/verify-f4-unipotent.ts';

const fixture = readFixture('f4-unipotent.json', new URL('./fixtures/oracles/f4-unipotent.json', import.meta.url));
it('pins all37 F4 records, both actual-value column conventions and exact source provenance', () =>
  verifyF4UnipotentInventory(fixture));

it('constructs standalone F4 character metadata without Weyl tables, class metadata or Green factors', () => {
  vi.spyOn(weyl, 'f4CharacterData').mockImplementation(() => {
    throw new Error('Weyl table blocked');
  });
  vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green factorization blocked');
  });
  vi.spyOn(F4UnipotentFamily.prototype, 'valueProvider').mockImplementation(() => {
    throw new Error('Value access blocked');
  });
  vi.spyOn(F4UnipotentFamily.prototype, 'classMetadataAt').mockImplementation(() => {
    throw new Error('Class metadata blocked');
  });
  try {
    const group = api.rootdatum('F4');
    const data = api.unipotentCharacters(group);
    expect(data.characters).toHaveLength(37);
    expect(data.group).toBe(group);
    expect(new api.UnipotentCharacters(group).characters).toBe(data.characters);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.characters) {
  it(`F4 characters ${entry.frame} roots=${entry.permutation}: full exact records and series`, () =>
    verifyF4CharacterCase(api, entry));
}
for (const entry of fixture.values) {
  it(`F4 actual values ${entry.frame} roots=${entry.permutation} p=${entry.characteristic}: full coefficients and labels`, () =>
    verifyF4ValueCase(api, entry));
}
it('matches Geck Table7.1 by S4 cycle type and retains the positive nonuniform sign', () =>
  verifyF4Geck(api));

it('shares cached Green/ICC factors while building actual values independently of Green row transforms', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const original = api.rootdatum('F4');
  const input = new api.RootDatum(original.simpleroots, original.simplecoroots);
  const transforms = vi.spyOn(kernel, 'transformRows');
  const principal = api.iccTable(input);
  const sign = api.iccTable(input, 1);
  const count = solve.mock.calls.length;
  try {
    const table = api.unipotentValues(input);
    expect(table.scalar).toHaveLength(37);
    expect(api.iccTable(input).scalar).toBe(principal.scalar);
    expect(api.iccTable(input, 1).scalar).toBe(sign.scalar);
    expect(solve).toHaveBeenCalledTimes(count);
    expect(transforms.mock.calls.map(([matrix]) => matrix.length).sort((a, b) => a - b)).toEqual([
      1, 1, 1, 1, 1, 1, 1, 1, 4, 4, 21,
    ]);
    const exact = api.cyclotomicUnipotentValues(input);
    for (const [i, row] of exact.scalar.entries()) {
      for (const [j, value] of row.entries()) {
        expect(canonicalPolynomial(value)).toEqual(canonicalPolynomial(table.scalar[i][j]));
      }
    }
  } finally {
    vi.restoreAllMocks();
  }
});

it('retains explicit scalar domains for characteristic-two and characteristic-three actual restrictions', () => {
  for (const p of [2, 3]) {
    const uc = api.unipotentClasses(api.rootdatum('F4'), p);
    expect(() => api.unipotentValues(uc)).toThrow(/exact/);
    expect(() => api.unipotentValues(api.rootdatum('F4'), p)).toThrow(/exact/);
    expect(api.unipotentValues(uc, { exact: true }).scalar).toHaveLength(37);

    if (p === 3) {
      expect(api.cyclotomicUnipotentValues(uc).scalar).toHaveLength(37);
    } else {
      expect(() => api.cyclotomicUnipotentValues(uc)).toThrow(/exact/);
    }
  }
});
