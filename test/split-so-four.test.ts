import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as classAPI from '../src/unipotent/green/UnipotentClasses.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifySO4Classes,
  verifySO4Characters,
  verifySO4Values,
  verifySO4ICC,
  verifySO4Control,
  verifySO4Inventory,
} from './fixtures/verify-split-so-four.ts';

const fixture = readFixture(
  'split-so-four.json',
  new URL('./fixtures/oracles/split-so-four.json', import.meta.url),
);
it('pins complete coupled-quotient SO4 oracles and independent tensor Jordan parameters', () =>
  verifySO4Inventory(api, fixture));

for (const c of fixture.cases) {
  it(`${c.variant} p=${c.characteristic} q=${c.fieldSize}: pure coupled classes and Springer metadata`, () => {
    const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Green blocked');
    });
    const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
      throw new Error('ICC blocked');
    });

    try {
      verifySO4Classes(api, c);
    } finally {
      solve.mockRestore();
      factor.mockRestore();
    }
  });
  it(`${c.variant} p=${c.characteristic} q=${c.fieldSize}: standalone exact characters`, () => {
    const classes = vi.spyOn(classAPI, 'unipotentClasses').mockImplementation(() => {
      throw new Error('Classes blocked');
    });
    const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Green blocked');
    });

    try {
      verifySO4Characters(api, c);
    } finally {
      classes.mockRestore();
      solve.mockRestore();
    }
  });
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${c.variant} p=${c.characteristic} q=${c.fieldSize}: full ${kind} coefficients in both column modes`, () =>
      verifySO4Values(api, c, kind));
  }
  it(`${c.variant} p=${c.characteristic} q=${c.fieldSize}: full ICC matrices and native indices`, () =>
    verifySO4ICC(api, c));
}

for (const c of fixture.controls) {
  it(`${c.family}4 p=${c.characteristic}: existing isogeny control`, () =>
    verifySO4Control(api, c));
}

it('checks SO4 central descent independently through component profiles and regular values', () => {
  const group = api.rootdatum('so', 4);
  const uc = api.unipotentClasses(group, 3);
  expect(uc.group).toBe(group);
  expect(uc.rationalClassCounts(3)).toEqual([1, 1, 1, 2]);
  expect(api.unipotentClasses(api.rootdatum('spin', 4), 3).rationalClassCounts(3)).toEqual([
    1, 2, 2, 4,
  ]);
  expect(api.unipotentClasses(api.rootdatum('pso', 4), 3).rationalClassCounts(3)).toEqual([
    1, 1, 1, 1,
  ]);
  expect(uc.closureCovers).toEqual([[1, 2], [3], [3], []]);

  const g = api.greenTable(uc);
  const v = api.unipotentValues(uc);
  expect(g.scalar[4].map((p) => p.toString())).toEqual(['0', '0', '0', 'q', '-q']);
  expect(
    g.scalar
      .slice(0, 4)
      .every(
        (r) =>
          api.CyclotomicHalfPolynomial.of(r[3]).toString() ===
          api.CyclotomicHalfPolynomial.of(r[4]).toString(),
      ),
  ).toBe(true);
  expect(
    v.scalar.every(
      (r) =>
        api.CyclotomicHalfPolynomial.of(r[3]).toString() ===
        api.CyclotomicHalfPolynomial.of(r[4]).toString(),
    ),
  ).toBe(true);
  const sizes = g.cardClass.map(api.CyclotomicHalfPolynomial.of);
  expect(
    sizes.reduce((sum, p) => sum.add(p), new api.CyclotomicHalfPolynomial([])).toCanonical(24),
  ).toEqual(api.CyclotomicHalfPolynomial.of(api.q.pow(4)).toCanonical(24));
  expect(sizes[3].mul(new api.CyclotomicHalfPolynomial([2])).toCanonical(24)).toEqual(
    api.CyclotomicHalfPolynomial.of(api.q.pow(2).sub(1).pow(2)).toCanonical(24),
  );
  expect(sizes[3].toCanonical(24)).toEqual(sizes[4].toCanonical(24));
  expect(g.specialize(3).cardClass).toEqual([1n, 8n, 8n, 32n, 32n]);
  expect(g.specialize(9).cardClass.reduce((a, b) => a + b, 0n)).toBe(9n ** 4n);

  const icc = api.iccTable(uc);
  expect(icc.scalar.map((r) => r.map((p) => p.toString()))).toEqual([
    ['1', '1', '1', '1'],
    ['0', '1', '0', '1'],
    ['0', '0', '1', '1'],
    ['0', '0', '0', '1'],
  ]);
  expect(icc.L[3][3].equals(api.q.pow(2).sub(1).pow(2))).toBe(true);
  expect(api.iccTable(uc, 1).localSystems).toEqual([[3, 0]]);
  expect(api.iccTable(uc, 1).scalar[0][0].equals(1)).toBe(true);
});

it('removes the characteristic-primary center without merging the geometric A1 supports', () => {
  const uc = api.unipotentClasses(api.rootdatum('so', 4), 2);
  const green = api.greenTable(uc);
  expect(uc.classes.map((c) => c.partition)).toEqual([
    [1, 1, 1, 1],
    [2, 2],
    [2, 2],
    [2, 2],
  ]);
  expect(uc.rationalClassCounts(4)).toEqual([1, 1, 1, 1]);
  expect(uc.springerSeries).toHaveLength(1);
  expect(green.rowNames).toEqual(['11,11', '11,2', '2,11', '2,2']);
  expect(green.specialize(2).cardClass).toEqual([1n, 3n, 3n, 9n]);
  expect(api.unipotentValues(uc).scalar).toHaveLength(4);
});

it('keeps coordinate isogenies and explicit products on their own certified product paths', () => {
  const coordinate = api.rootdatum('sl', 2).product(api.rootdatum('pgl', 2));
  expect(api.unipotentClasses(coordinate, 3).rationalClassCounts(3)).toEqual([1, 1, 2, 2]);
  const input = api.directProduct(api.rootdatum('so', 4), api.rootdatum('gl', 2));
  const uc = api.unipotentClasses(input, 3);
  expect(uc.productFrobenius).toBe(input);
  expect(api.unipotentValues(uc).scalar).toHaveLength(8);
  expect(api.greenTable(uc).columnNames).toHaveLength(10);
  expect(api.iccTable(uc).seriesCount).toBe(2);
});

it('selects twisted D2 before the product path in both characteristics', () => {
  const input = api.spets(api.rootdatum('so', 4), [1, 0]);
  const uc = api.unipotentClasses(input, 3);
  expect(uc.coset).toBe(input);
  expect(uc.rationalClassCounts(3)).toEqual([1, 2]);
  expect(api.greenTable(uc).rowNames).toEqual(['11', '2', 'cuspidal']);
  expect(api.unipotentValues(uc).scalar).toHaveLength(2);
  expect(api.iccTable(uc).seriesCount).toBe(2);
  expect(api.unipotentCharacters(input).characters).toHaveLength(2);
  const even = api.unipotentClasses(input, 2);
  expect(even.coset).toBe(input);
  expect(even.rationalClassCounts(4)).toEqual([1, 1]);
  expect(even.springerSeriesAt(4).map((s) => s.localSystems.length)).toEqual([2]);
  expect(api.iccTable(even).specialize(4).L).toEqual([
    [1n, 0n],
    [0n, 255n],
  ]);
});
