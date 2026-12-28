import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { weylCharacterTable } from '../src/hecke/weyl/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';

const a = readFixture(
  'hecke-type-a-characters.json',
  new URL('./fixtures/oracles/hecke-type-a-characters.json', import.meta.url),
);
const b = readFixture(
  'hecke-type-b-characters.json',
  new URL('./fixtures/oracles/hecke-type-b-characters.json', import.meta.url),
);
const d = readFixture(
  'hecke-type-d-characters.json',
  new URL('./fixtures/oracles/hecke-type-d-characters.json', import.meta.url),
);
const cases = [
  ...a.cases.filter((c) => ['A3-group', 'A6-q'].includes(c.name)),
  ...b.cases.filter((c) => ['B4-group', 'C3-unequal'].includes(c.name)),
  ...d.cases.filter((c) => ['D4-group', 'D5-equal', 'D6-equal'].includes(c.name)),
];

it.each(cases)('matches the exact ordered ordinary table in pinned $name Julia data', async (c) => {
  const T = await weylCharacterTable(new Coxeter(c.cartan));
  expect(T.order).toBe(BigInt(c.order));
  expect(T.size).toBe(BigInt(c.groupValues.length));
  expect([...T.columns()].map((x) => x.word)).toEqual(c.classWords);
  expect([...T.columns()].map((x) => x.classSize)).toEqual(c.classSizes.map(BigInt));
  expect([...T.columns()].map((x) => x.centralizer)).toEqual(c.centralizers.map(BigInt));
  for (const [i, row] of c.groupValues.entries()) {
    for (const [j, value] of row.entries()) {
      expect(T.value(i, j)).toBe(BigInt(value));
    }
  }
});

it('agrees pointwise and coefficientwise for a mixed D4 times G2 tensor square', async () => {
  const T = await weylCharacterTable(
    new Coxeter(blockDiagonal(new Coxeter('D', 4).cartan, new Coxeter('G', 2).cartan)),
  );
  const f = T.character([3, 4]),
    square = f.tensor(f);
  const coefficients = [...square.decompose()];
  expect(coefficients.length).toBeGreaterThan(1);
  expect(coefficients.reduce((n, c) => n + c.multiplicity * c.degree, 0n)).toBe(
    square.degree.toBigInt(),
  );
  for (const c of T.columns()) {
    expect(square.value(c.index).equals(T.value([3, 4], c.index) ** 2n)).toBe(true);
    const reconstructed = coefficients.reduce(
      (n, r) => n + r.multiplicity * T.value(r.index, c.index),
      0n,
    );
    expect(square.value(c.index).equals(reconstructed)).toBe(true);
  }
  const dense = T.classFunction(square.values);
  for (const r of T.rows()) {
    expect(square.multiplicity(r.index)).toEqual(dense.multiplicity(r.index));
  }
});

it('retains the recognized A labels for D2 and D3 without an alternate numbering', async () => {
  const D2 = await weylCharacterTable(new Coxeter('D', 2));
  expect(D2.family).toBe('product');
  expect(D2.factorSizes).toEqual([2n, 2n]);
  expect([...D2.rows()].map((r) => r.label)).toEqual(['11,11', '11,2', '2,11', '2,2']);
  const D3 = await weylCharacterTable(new Coxeter('D', 3));
  expect(D3.family).toBe('A');
  expect([...D3.rows()].map((r) => r.label)).toEqual(['1111', '211', '22', '31', '4']);
});
