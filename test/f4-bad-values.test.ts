import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import {
  verifyF4BadValueInventory,
  verifyF4BadValueCase,
  verifyF4BadPhases,
  verifyF4ThreeScalarAPI,
  verifyF4ThreeLiterature,
} from './fixtures/verify-f4-bad-values.ts';

const fixture = readFixture('f4-bad-unipotent-values.json', new URL('./fixtures/oracles/f4-bad-unipotent-values.json', import.meta.url));
it('pins complete exact F4 bad-characteristic actual values and all Springer blocks', () =>
  verifyF4BadValueInventory(fixture));
for (const entry of fixture.cases) {
  const label = `p=${entry.characteristic} ${entry.frame} roots=${entry.permutation}`;
  it(`F4 actual values ${label}: full coefficients, both column conventions and scalar types`, () =>
    verifyF4BadValueCase(api, entry));
  it(`F4 regular phases ${label}: exact Marcelo-Shinoda differences`, () =>
    verifyF4BadPhases(api, entry));
  if (entry.characteristic === 3) {
    it(`F4 characteristic-three scalar API ${label}: exact legacy zeta3 types and coefficients`, () =>
      verifyF4ThreeScalarAPI(api, entry));
    it(`F4 characteristic-three Table6.B ${label}: every regular value and Remark4.5`, () =>
      verifyF4ThreeLiterature(api, entry));
  }
}

it('lifts existing rational unipotent tables without changing their default scalar contract', () => {
  for (const group of [api.rootdatum('gl', 3), api.rootdatum('sp', 4), api.rootdatum('F4')]) {
    const rational = api.unipotentValues(group);
    const exact = api.unipotentValues(group, { exact: true });
    expect(exact.kind).toBe('unipotent');
    expect(exact.rowNames).toEqual(rational.rowNames);
    for (const [i, row] of exact.scalar.entries()) {
      for (const [j, value] of row.entries()) {
        expect(value).toBeInstanceOf(api.CyclotomicHalfPolynomial);
        expect(canonicalPolynomial(value.toRationalPolynomial())).toEqual(
          canonicalPolynomial(rational.scalar[i][j]),
        );
      }
    }
  }
});

it('reuses every bad-characteristic ICC factor without constructing ordinary Green rows', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  try {
    for (const p of [2, 3]) {
      const original = api.rootdatum('F4');
      const input = api.unipotentClasses(
        new api.RootDatum(original.simpleroots, original.simplecoroots),
        p,
      );
      const count = input.springerSeries.length;
      const before = Array.from({ length: count }, (_, i) => api.iccTable(input, i));
      const called = solve.mock.calls.length;
      api.unipotentValues(input, { exact: true });
      expect(solve).toHaveBeenCalledTimes(called);
      for (let i = 0; i < count; i++) {
        expect(api.iccTable(input, i).scalar).toBe(before[i].scalar);
      }
    }
  } finally {
    vi.restoreAllMocks();
  }
});
