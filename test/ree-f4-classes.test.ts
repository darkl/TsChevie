import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/GreenKernel.js';
import {
  verifyReeF4Inventory,
  verifyReeF4Frobenius,
  verifyReeF4Classes,
  verifyReeF4Fusion,
} from './fixtures/verify-ree-f4-classes.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/ree-f4-class-metadata.json', import.meta.url), 'utf8'),
);
it('pins exact Ree F4 metadata and integral pullbacks from the public Julia reference', () =>
  verifyReeF4Inventory(fixture));
for (const entry of fixture.cases) {
  it(`Ree F4 ${entry.frame} roots=${entry.permutation}: exact isogeny, arbitrary m and reflection reversal`, () =>
    verifyReeF4Frobenius(api, entry));
  it(`Ree F4 ${entry.frame} roots=${entry.permutation}: geometric metadata and rational descent`, () =>
    verifyReeF4Classes(api, entry));
}
it('keeps ordinary root-datum coset validation strict', () => {
  expect(() => api.spets(api.rootdatum('F4'), fixture.cases[0].basePullback)).toThrow();
  expect(() => api.spets(api.rootdatum('F4'), [3, 2, 1, 0])).toThrow();
});
it('matches the independent Ree parabolic fusion packets and full-group Q=2 boundary', () =>
  verifyReeF4Fusion(api));
it('reads Ree class metadata without building Green or ICC matrices', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Unexpected Green factorization');
  });
  try {
    const uc = new api.UnipotentClasses(api.rootdatum('2F4'));
    expect(uc.classes).toHaveLength(10);
    expect(uc.rationalClassNamesAt(8)).toHaveLength(19);
    expect(uc.closureCovers).toHaveLength(10);
    expect(solve).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});
