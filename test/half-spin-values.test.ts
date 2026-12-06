import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  halfSpinGroup,
  halfSpinInput,
  verifyHalfSpinInventory,
  verifyHalfSpinValueCase,
} from './fixtures/verify-half-spin-values.ts';

const fixture = readFixture(
  'half-spin-values.json',
  new URL('./fixtures/oracles/half-spin-values.json', import.meta.url),
);

it('pins complete half-spin tables, transported D4 cosets, and separate quotient controls', () => {
  verifyHalfSpinInventory(fixture);
});

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`half-spin D${entry.rank} orientation=${entry.orientation} p=${entry.characteristic} twisted=${entry.twisted}: exact ${kind} in both column conventions`, () => {
      verifyHalfSpinValueCase(api, entry, kind);
    }, 600000);
  }
}

it('rejects the diagram involution exchanging half-spin kernels on the actual lattice', () => {
  for (const control of fixture.rejectionCases) {
    const group = halfSpinGroup(api, control);
    expect(group.simpleroots).toEqual(control.simpleRoots);
    expect(group.simplecoroots).toEqual(control.simpleCoroots);
    expect(() => api.spets(group, control.simplePermutation)).toThrow(/integer/);
    for (const q of control.oddFieldControls) {
      expect(
        control.frobenius.flat().some((s) => {
          const [n, d = 1n] = s.split('/').map(BigInt);
          return (n * BigInt(q)) % d !== 0n;
        }),
      ).toBe(true);
    }
  }
});

it('treats the identity half-spin coset as the split form', () => {
  const entry = fixture.cases[0];
  const group = halfSpinGroup(api, entry);
  expect(api.greenTable(api.spets(group), { exact: true }).scalar).toEqual(
    api.greenTable(group, { exact: true }).scalar,
  );
  expect(api.unipotentValues(api.spets(group)).scalar).toEqual(api.unipotentValues(group).scalar);
});

it('retains the integral kernel-preserving D4 Frobenius action', () => {
  for (const entry of fixture.cases.filter((c) => c.twisted)) {
    const input = halfSpinInput(api, entry);
    if (!(input instanceof api.RootDatumCoset)) {
      throw new Error('Expected twisted half-spin input');
    }
    expect(input.F).toEqual(entry.frobenius);
  }
});

it('preserves half-spin values under paired integral shears and the exact real scalar options', () => {
  const group = api.rootdatum('halfspin', 12);
  const sheared = new api.RootDatum(
    group.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + 2 * row[0] : x))),
    group.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - 2 * row[1] : x))),
  );
  const table = api.greenTable(group, { exact: true });
  expect(api.greenTable(sheared, { exact: true, fieldSize: 3n ** 33n }).scalar).toEqual(
    table.scalar,
  );
  expect(api.unipotentValues(sheared).scalar).toEqual(api.unipotentValues(group).scalar);
  expect(() => api.greenTable(group)).toThrow(/exact: true/);
  expect(() => table.specialize(4)).toThrow(/odd characteristic/);
  const real = api.greenTable(group, { squareRoots: true });
  expect(
    real.scalar.map((row) => row.map((p) => api.CyclotomicHalfPolynomial.of(p).toCanonical(4))),
  ).toEqual(table.scalar.map((row) => row.map((p) => p.toCanonical(4))));
});
