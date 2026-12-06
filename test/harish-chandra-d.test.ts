import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import { identity, blockDiagonal } from '../src/algebra/Matrix.js';
import { evenSignedParameters } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import {
  evenSignedClassWord,
  evenSignedWordClass,
} from '../src/unipotent/type-d/EvenSignedWords.js';
import { symbolBipartition } from '../src/unipotent/levi/shared/ClassicalLeviCharacters.js';
import {
  verifyDHarishChandraCase,
  verifyDHarishChandraInventory,
} from './fixtures/verify-harish-chandra-d.ts';
const fixture = readFixture('harish-chandra-d.json', new URL('./fixtures/oracles/harish-chandra-d.json', import.meta.url));
it('pins exact D Harish-Chandra matrices and fork/degenerate conventions', () =>
  verifyDHarishChandraInventory(fixture));
for (const c of fixture.cases) {
  it(
    `${c.family}${c.parameters} orientation=${c.orientation} Levi=${c.leviSimpleRoots} frame=${c.permutation ?? 'standard'}`,
    () => verifyDHarishChandraCase(api, c),
    30_000,
  );
}

it('distinguishes the two D6 spin ends by the trivial source of the (3,3) degenerate pair', () => {
  const group = api.rootdatum('so', 12);
  const tables = [
    [0, 2, 3, 4, 5],
    [1, 2, 3, 4, 5],
  ].map((roots) => api.harishChandraInduction(group, roots));
  const pair = tables[0].targetCharacters.flatMap((c, i) => {
    if (
      c.parameter.kind === 'symbol' &&
      c.parameter.symbol.degeneracy !== undefined &&
      symbolBipartition(c.parameter.symbol).every((parts) => parts.join(',') === '3')
    ) {
      return [i];
    }

    return [];
  });
  expect(pair).toHaveLength(2);
  const sourcePartition = (c: api.HarishChandraCharacter): string => {
    if (c.parameter.kind !== 'product' || c.parameter.factors[0].kind !== 'partition') {
      throw new Error('Expected a GL6 partition source');
    }

    return c.parameter.factors[0].parts.join(',');
  };
  const trivial = tables[0].sourceCharacters.findIndex((c) => sourcePartition(c) === '6');
  const first = pair.find((j) => tables[0].scalar[trivial][j] === 1n)!;
  const second = pair.find((j) => j !== first)!;
  const restrictions = (table: api.HarishChandraTable, j: number): string[] =>
    table.sourceCharacters
      .flatMap((c, i) => {
        const value = table.scalar[i][j];
        expect(value === 0n || value === 1n).toBe(true);
        if (value === 1n) {
          return [sourcePartition(c)];
        }
        return [];
      })
      .sort();
  expect(restrictions(tables[0], first)).toEqual(['4,2', '6']);
  expect(restrictions(tables[0], second)).toEqual(['3,3', '5,1']);
  expect(restrictions(tables[1], first)).toEqual(['3,3', '5,1']);
  expect(restrictions(tables[1], second)).toEqual(['4,2', '6']);
});

it('classifies minimal D words including every split class through rank eight', () => {
  for (let rank = 2; rank <= 8; rank++) {
    for (const parameter of evenSignedParameters(rank).classes) {
      const word = evenSignedClassWord(parameter);
      expect(evenSignedWordClass(rank, word)).toEqual(parameter);
      const swapped = word.map((s) => {
        if (s === 0) {
          return 1;
        }
        if (s === 1) {
          return 0;
        }
        return s;
      });
      const expected = { ...parameter };

      if (parameter.degeneracy !== undefined) {
        if (parameter.degeneracy === 0) {
          expected.degeneracy = 1;
        } else {
          expected.degeneracy = 0;
        }
      }

      expect(evenSignedWordClass(rank, swapped)).toEqual(expected);
    }
  }
});

it('retains a nonprincipal D4 cuspidal source and actual central Frobenius', () => {
  const base = api.rootdatum('spin', 10);
  const group = base.product(api.torus(2));
  const action = blockDiagonal(identity(base.rank), [
    [0, -1],
    [1, 0],
  ]);
  const input = new api.RootDatumCoset(group, action);
  const table = api.harishChandraInduction(input, [0, 1, 2, 3]);
  const row = table.rowNames.findIndex((name) => name.startsWith('D4'));
  expect(table.columnNames.filter((_, j) => table.scalar[row][j] !== 0n)).toEqual([
    'D4:2',
    'D4:11',
  ]);
  expect(table.scalar[row].filter((v) => v !== 0n)).toEqual([1n, 1n]);
  expect(table.group).toBe(group);
  expect(table.coset).toBe(input);
  expect(table.levi.rank).toBe(group.rank);
  expect(table.leviCoset!.W).toBe(table.levi);
  expect(table.leviCoset!.F).toEqual(action);
  expect(table.scalar).toEqual(api.harishChandraInduction(base, [0, 1, 2, 3]).scalar);
  expect(api.harishChandraInduction(input, [3, 2, 1, 0])).toBe(table);
  expect(Reflect.set(table.classicalRoots!, '0', -1)).toBe(false);
  expect(api.harishChandraInduction(new api.Coxeter('D', 5), [0, 1, 2, 3]).scalar).toEqual(
    api.harishChandraInduction(api.rootdatum('pso', 10), [0, 1, 2, 3]).scalar,
  );
  const twisted = api.harishChandraInduction(api.rootdatum('so-', 10), [0, 1]);
  expect(twisted.classicalRank).toBe(2);
  expect(twisted.sourceCharacters[0].degree.equals(api.q.pow(2))).toBe(true);
});

it('checks a held-out D9 nonprincipal Levi by the complete symmetric-power coproduct', () => {
  const green = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  try {
    const group = api.rootdatum('spin', 18);
    const table = api.harishChandraInduction(group, [0, 1, 2, 3, 5, 6, 7, 8]);
    const row = table.rowNames.indexOf('D4\\otimes 5');
    expect(row).toBeGreaterThanOrEqual(0);
    const supported = table.targetCharacters
      .flatMap((c, j) => {
        if (table.scalar[row][j] === 0n) {
          return [];
        }

        expect(table.scalar[row][j]).toBe(1n);
        expect(c.parameter.kind).toBe('symbol');

        if (c.parameter.kind !== 'symbol') {
          throw new Error('Expected a D symbol');
        }

        expect(c.parameter.symbol.defect).toBe(4);
        return [JSON.stringify(symbolBipartition(c.parameter.symbol))];
      })
      .sort();
    const expected = Array.from({ length: 6 }, (_, i) => {
      let left: number[] = [];
      let right: number[] = [];
      if (i > 0) {
        left = [i];
      }
      if (i < 5) {
        right = [5 - i];
      }
      return JSON.stringify([left, right]);
    }).sort();
    expect(supported).toEqual(expected);
    expect(green).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
}, 30_000);
