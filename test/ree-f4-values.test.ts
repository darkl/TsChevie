import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as reeValues from '../src/unipotent/exceptional/ReeF4Values.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyReeGAPBoundary,
  verifyReeHimstedt,
  verifyReeValueCase,
  verifyReeValueInventory,
} from './fixtures/verify-ree-f4-values.ts';

const fixture = readFixture(
  'ree-f4-values.json',
  new URL('./fixtures/oracles/ree-f4-values.json', import.meta.url),
);
it('pins complete Ree actual restrictions, source provenance, geometric indices and the independent GAP certificate', () =>
  verifyReeValueInventory(fixture));
for (const entry of fixture.cases) {
  it(`Ree actual values ${entry.frame} roots=${entry.permutation}: all 21 rows and both exact column conventions`, () =>
    verifyReeValueCase(api, entry));
}
it('matches Himstedt Table A.1 using consistent Suzuki-series phases', () =>
  verifyReeHimstedt(api));
it('matches all 399 GAP restrictions, the index-two sign and the outer order-four degree 1728 phases', () =>
  verifyReeGAPBoundary(api, fixture));
it('reuses cached ICC factors and computes actual restrictions independently of Green row transforms', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const reconstruct = vi.spyOn(reeValues, 'reeF4UnipotentValues');
  const input = new api.ReeFrobenius();
  const uc = api.unipotentClasses(input);
  const before = Array.from({ length: 7 }, (_, i) => api.iccTable(uc, i, { exact: true }));
  const count = solve.mock.calls.length;
  expect(reconstruct).not.toHaveBeenCalled();
  vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green row transform blocked');
  });
  try {
    const table = api.unipotentValues(uc, { exact: true });
    expect(table.scalar).toHaveLength(21);
    expect(reconstruct).toHaveBeenCalledTimes(1);
    api.unipotentValues(uc, { exact: true });
    expect(reconstruct).toHaveBeenCalledTimes(1);
    expect(solve).toHaveBeenCalledTimes(count);
    for (const [i, icc] of before.entries()) {
      expect(api.iccTable(uc, i, { exact: true }).scalar).toBe(icc.scalar);
    }
  } finally {
    vi.restoreAllMocks();
  }
});
it('validates Ree fields and preserves the rational and Q(zeta3) scalar boundaries', () => {
  const input = api.rootdatum('2F4');
  expect(() => api.unipotentValues(input)).toThrow(/exact/);
  expect(() => api.cyclotomicUnipotentValues(input)).toThrow(/exact/);
  const table = api.unipotentValues(input, { exact: true });
  for (const Q of [1, 3, 4, 16]) {
    expect(() => table.specialize(Q)).toThrow(RangeError);
  }
});
