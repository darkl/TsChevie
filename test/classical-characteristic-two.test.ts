import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { canonicalHalfPolynomial } from './fixtures/verify-symplectic-values.ts';
import {
  verifyClassicalP2Case,
  verifyClassicalP2Inventory,
} from './fixtures/verify-classical-p2-values.ts';
import { symmetricSixRows, verifySp4Two } from './fixtures/sp4-two.ts';

const fixture = readFixture('classical-characteristic-two.json', new URL('./fixtures/oracles/classical-characteristic-two.json', import.meta.url));

it('pins exact characteristic-two B/C/D tables and explicit oracle limitations', () => {
  verifyClassicalP2Inventory(fixture);
});

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${entry.family}${entry.dimension} p=2 ${kind}: full exact tables, both column conventions and finite fields`, () => {
      verifyClassicalP2Case(api, entry, kind);
    }, 120000);
  }
}

it('derives the S6 cuspidal sign row without Green data', () => {
  expect(symmetricSixRows()[5]).toEqual([1n, -1n, -1n, 1n, -1n, 1n]);
});

it('checks Sp4(2) using its faithful six-form action and ordinary S6 characters', () => {
  verifySp4Two(api);
});

it('retains the normalized Sp4 cuspidal Springer block in both public tables', () => {
  const group = api.rootdatum('sp', 4),
    uc = api.unipotentClasses(group, 2);
  const green = api.greenTable(uc),
    values = api.unipotentValues(uc);
  expect(uc.springerSeries.map((s) => s.harishChandraSeries)).toEqual([0, 1]);
  const row = green.rowNames.indexOf('C0:|');
  const columns = ['4(11)', '4(2)'].map((name) => green.columnNames.indexOf(name));
  expect(columns.map((c) => canonicalHalfPolynomial(green.scalar[row][c]))).toEqual([
    [[2, '1', '0']],
    [[2, '-1', '0']],
  ]);
  const cuspidal = values.rowSymbols!.findIndex((s) => s.defect === 3);
  expect(columns.map((c) => canonicalHalfPolynomial(values.scalar[cuspidal][c]))).toEqual([
    [[2, '1/2', '0']],
    [[2, '-1/2', '0']],
  ]);
});

it('uses D4 cuspidal rank four and its distinct nonprincipal Fourier series', () => {
  const uc = api.unipotentClasses(api.rootdatum('pso', 8), 2);
  const green = api.greenTable(uc),
    values = api.unipotentValues(uc);
  expect(uc.springerSeries.map((s) => [s.levi.length, s.harishChandraSeries])).toEqual([
    [0, 0],
    [4, 1],
  ]);
  const cuspidal = values.rowSymbols!.findIndex((s) => s.defect === 4);
  const row = green.rowNames.indexOf('B0:|');
  expect(green.scalar[row].filter((p) => !p.isZero).map(canonicalHalfPolynomial)).toEqual([
    [[4, '1', '0']],
    [[4, '-1', '0']],
  ]);
  expect(values.scalar[cuspidal].some((p) => !p.isZero)).toBe(true);
});

it('lifts characteristic-two values through exact scalar options and keeps explicit branches', () => {
  for (const group of [
    api.rootdatum('sp', 4),
    api.rootdatum('spin', 7),
    api.rootdatum('halfspin', 8),
  ]) {
    const uc = api.unipotentClasses(group, 2);
    for (const q of [2, 4]) {
      const rational = api.greenTable(uc, q);
      const radical = api.greenTable(group, q, { squareRoots: true });
      const exact = api.greenTable(group, q, { exact: true });
      const cyclotomic = api.cyclotomicGreenTable(group, q);
      expect(radical.scalar.map((row) => row.map((x) => x.toBigInt()))).toEqual(rational.scalar);
      expect(exact.scalar.map((row) => row.map((x) => x.toBigInt()))).toEqual(rational.scalar);
      expect(cyclotomic.scalar.map((row) => row.map((x) => x.toBigInt()))).toEqual(rational.scalar);
      expect(exact.columnNames).toEqual(rational.columnNames);
      expect(
        api.cyclotomicUnipotentValues(group, q).scalar.map((row) => row.map((x) => x.toBigInt())),
      ).toEqual(api.unipotentValues(uc, q).scalar);
    }
    expect(() => api.greenTable(uc, 3)).toThrow(/recorded characteristic/);
    expect(() => api.unipotentValues(uc).specialize(3)).toThrow(/recorded characteristic/);
  }
});

it('checks the D8 q=2 flag count independently of the narrowed numeric oracle', () => {
  const q = 2n,
    rank = 8;
  const degrees = [...Array.from({ length: rank - 1 }, (_, i) => 2 * (i + 1)), rank];
  const flags = degrees.reduce((n, d) => n * ((q ** BigInt(d) - 1n) / (q - 1n)), 1n);
  expect(flags).toBe(12651918776970598125n);
  for (const form of ['pso', 'spin', 'halfspin'] as const) {
    const table = api.greenTable(api.rootdatum(form, 16), q);
    expect(table.scalar[0][0]).toBe(flags);
    expect(table.cardClass.reduce((a, b) => a + b, 0n)).toBe(q ** 112n);
  }
}, 120000);
