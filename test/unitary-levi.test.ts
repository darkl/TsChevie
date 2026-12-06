import { expect, it, vi } from 'vitest';
import { blockDiagonal, matrixPower } from '../src/algebra/Matrix.js';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as factors from '../src/unipotent/type-a/TypeAFactorization.js';
import { unitaryPartitionData } from '../src/unipotent/type-a/UnitaryPartitions.js';
import { productFactors } from './fixtures/CharacterParameters.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import {
  verifyUnitaryLeviCase,
  verifyUnitaryLeviInventory,
} from './fixtures/verify-unitary-levi.ts';

const fixture = readFixture(
  'unitary-levi.json',
  new URL('./fixtures/oracles/unitary-levi.json', import.meta.url),
);
it('pins full exact unitary HC and Lusztig coefficients and actual Frobenius data', () =>
  verifyUnitaryLeviInventory(fixture));

for (const c of fixture.cases) {
  it(`${c.kind} ${c.family}${c.parameters} blocks=${c.blockSizes} word=${c.twistWord} frame=${c.permutation ?? 'standard'}`, () =>
    verifyUnitaryLeviCase(api, c));
}

it('induces the rational-parabolic torus of U3 to the two principal characters', () => {
  const table = api.harishChandraInduction(api.rootdatum('u', 3));
  expect(table.columnNames).toEqual(['11', '^2A2', '2']);
  expect(table.scalar).toEqual([[1n, 0n, 1n]]);
  expect(table.parabolicIndex.toString()).toBe('q^3 + 1');
});

it('retains signed U3 nonsplit torus induction and its adjoint', () => {
  const group = api.rootdatum('u', 3);
  expect(api.lusztigInduction(group, [], [0]).scalar).toEqual([[-1n, -1n, 1n]]);
  expect(api.lusztigRestriction(group, [], [0]).apply([1, 0, 0])).toEqual([-1n]);
});

function factorParts(character: api.HarishChandraCharacter): readonly (readonly number[])[] {
  if (character.parameter.kind === 'partition') {
    return [character.parameter.parts];
  }

  return productFactors(character.parameter).map((parameter) => {
    if (parameter.kind !== 'partition') {
      throw new Error('Expected a type-A factor partition');
    }

    return parameter.parts;
  });
}

it('matches independent Hermitian flag counts for U3 and the maximal isotropic planes of U4', () => {
  const small = api.harishChandraInduction(api.rootdatum('u', 3));
  const planes = api.harishChandraInduction(api.rootdatum('u', 4), [0, 2]);
  const expected = new api.LaurentPolynomial([1, 1, 0, 1, 1]);
  expect(planes.parabolicIndex.equals(expected)).toBe(true);

  for (const q of [2n, 3n, 5n, 8n]) {
    expect(small.parabolicIndex.evaluate(q).toBigInt()).toBe(q ** 3n + 1n);
    expect(planes.parabolicIndex.evaluate(q).toBigInt()).toBe((q + 1n) * (q ** 3n + 1n));
  }
});

it('retains the U3 cuspidal source in the higher-rank Harish-Chandra series', () => {
  const t = api.harishChandraInduction(api.rootdatum('u', 5), [1, 2]);
  const row = t.rowNames.indexOf('Id\\otimes ^2A2');
  expect(row).toBeGreaterThanOrEqual(0);
  expect(t.columnNames.filter((_, j) => t.scalar[row][j] !== 0n)).toEqual(['^2A2:11', '^2A2:2']);
  expect(t.scalar[row].filter((n) => n !== 0n)).toEqual([1n, 1n]);
});

it('distinguishes odd and even rational Frobenius cycles while preserving the full lattice action', () => {
  const odd = requiredFixture(
    fixture.cases.find(
      (c) =>
        c.family === 'u' && c.parameters[0] === 6 && c.factors.some((f) => f.extensionDegree === 3),
    ),
  );
  const even = requiredFixture(
    fixture.cases.find(
      (c) =>
        c.family === 'u' && c.parameters[0] === 8 && c.factors.some((f) => f.extensionDegree === 4),
    ),
  );
  const oddTable = api.lusztigInduction(api.rootdatum('u', 6), odd.leviSimpleRoots, odd.twistWord);
  const evenTable = api.lusztigInduction(
    api.rootdatum('u', 8),
    even.leviSimpleRoots,
    even.twistWord,
  );
  expect(oddTable.factors).toEqual([
    { blocks: [0, 1, 2], size: 2, extensionDegree: 3, unitary: true },
  ]);
  expect(evenTable.factors[0].extensionDegree).toBe(4);
  expect(evenTable.factors[0].unitary).toBeUndefined();
  expect(oddTable.sourceCharacters[0].degree.toString()).toBe('q^3');
  expect(evenTable.sourceCharacters[0].degree.toString()).toBe('q^4');
  const torus = api.lusztigInduction(api.rootdatum('u', 3), [], [0]);
  expect(matrixPower(torus.leviCoset.F, 3)).toEqual([
    [-1, 0, 0],
    [0, -1, 0],
    [0, 0, -1],
  ]);
});

it('requires an F-stable HC Levi and permits a rational Lusztig Levi normalized by wF', () => {
  const c = requiredFixture(
    fixture.cases.find(
      (c) => c.family === 'u' && c.parameters[0] === 8 && c.blockSizes.join(',') === '3,3,2',
    ),
  );
  const group = api.rootdatum('u', 8);
  expect(() => api.harishChandraInduction(group, c.leviSimpleRoots)).toThrow(/Frobenius-stable/);
  expect(() => api.lusztigInduction(group, c.leviSimpleRoots)).toThrow(/normalize/);
  const table = api.lusztigInduction(group, c.leviSimpleRoots, c.twistWord);
  expect(table.factors.every((f) => f.unitary === true)).toBe(true);
  expect(table.leviCoset.W).toBe(table.levi);
  expect(table.scalar).toHaveLength(18);
});

it('preserves a central-torus Frobenius and existing rank-one root-trivial conventions', () => {
  const base = api.rootdatum('su', 6);
  const group = base.W.product(api.torus(2));
  const action = blockDiagonal(base.F, [
    [0, -1],
    [1, 0],
  ]);
  const input = new api.RootDatumCoset(group, action);
  const roots = [0, 1, 3, 4];
  const table = api.harishChandraInduction(input, roots);
  expect(table.coset).toBe(input);
  expect(table.leviCoset!.F).toEqual(action);
  expect(table.scalar).toEqual(api.harishChandraInduction(base, roots).scalar);
  expect(api.harishChandraInduction(api.rootdatum('u', 2)).scalar).toEqual([[1n, 1n]]);
  expect(api.lusztigInduction(api.rootdatum('u', 2), [], [0]).scalar).toEqual([[-1n, 1n]]);
});

it('supports a held-out U10 Levi with the U6 cuspidal source without Green or ICC construction', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(factors, 'typeAFactorization').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  try {
    const table = api.harishChandraInduction(api.rootdatum('u', 10), [0, 2, 3, 4, 5, 6, 8]);
    expect(table.blockSizes).toEqual([2, 6, 2]);
    expect(table.scalar).toHaveLength(22);
    expect(table.columnNames).toHaveLength(42);
    expect(table.scalar.flat().every((n) => n >= 0n)).toBe(true);

    for (const [i, c] of table.sourceCharacters.entries()) {
      const source = factorParts(c)[1];
      const core = unitaryPartitionData(source).core;
      const support = table.scalar[i].flatMap((n, j) => (n === 0n ? [] : [j]));
      expect(
        support.every(
          (j) => unitaryPartitionData(factorParts(table.targetCharacters[j])[0]).core === core,
        ),
      ).toBe(true);

      if (source.join(',') === '3,2,1') {
        expect(support).toHaveLength(3);
        expect(support.map((j) => table.scalar[i][j])).toEqual([1n, 1n, 1n]);
      }
    }

    expect(solve).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});
