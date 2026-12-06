import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import { blockDiagonal, identity } from '../src/algebra/Matrix.js';
import { bipartitions } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import {
  signedCharacter,
  signedCharacterData,
} from '../src/unipotent/classical/characters/SignedCharacters.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import * as api from '../src/index.js';
import {
  verifyBCHarishChandraCase,
  verifyBCHarishChandraInventory,
} from './fixtures/verify-harish-chandra-bc.ts';

const fixture = readFixture('harish-chandra-bc.json', new URL('./fixtures/oracles/harish-chandra-bc.json', import.meta.url));
it('pins exact B/C Harish-Chandra matrices, symbols and actual Levi lattices', () =>
  verifyBCHarishChandraInventory(fixture));
for (const c of fixture.cases) {
  // The same high-rank coefficient assertions run under coverage instrumentation.
  it(
    `${c.family}${c.parameters} roots=${c.leviSimpleRoots} frame=${c.permutation ?? 'standard'}`,
    () => verifyBCHarishChandraCase(api, c),
    30_000,
  );
}

it('keeps the cuspidal B2 source in its nonprincipal B3 series', () => {
  const t = api.harishChandraInduction(api.rootdatum('so', 7), [0, 1]);
  const row = t.rowNames.indexOf('B2\\otimes Id');
  expect(row).toBeGreaterThanOrEqual(0);
  expect(t.columnNames.filter((_, j) => t.scalar[row][j] !== 0n)).toEqual(['B2:2', 'B2:11']);
  expect(t.scalar[row].filter((x) => x !== 0n)).toEqual([1n, 1n]);
});

it('preserves Harish-Chandra transitivity through the paired C2 frame inside C3', () => {
  const G = api.rootdatum('sp', 6);
  const through = api.harishChandraInduction(G, [0, 1]);
  const small = api.harishChandraInduction(api.rootdatum('sp', 4), [0]);
  const direct = api.harishChandraInduction(G, [0]);
  const composite = small.scalar.map((row) =>
    through.columnNames.map((_, j) =>
      row.reduce((sum, value, i) => sum + value * through.scalar[i][j], 0n),
    ),
  );
  expect(composite).toEqual(direct.scalar);
});

it('recovers the signed Weyl dimensions in the split torus row and its exact flag polynomial', () => {
  const group = api.rootdatum('so', 9);
  const table = api.harishChandraInduction(group);
  const weyl = signedCharacterData(4);
  const identityClass = weyl.partitions.findIndex(
    ([positive, negative]) => positive.join(',') === '1,1,1,1' && negative.length === 0,
  );
  expect(table.scalar[0]).toEqual([
    ...weyl.characters.map((row) => row[identityClass]),
    ...Array<bigint>(5).fill(0n),
  ]);
  let flag = new api.LaurentPolynomial([1]);

  for (let i = 1; i <= 4; i++) {
    flag = flag.mul(new api.LaurentPolynomial(Array<number>(2 * i).fill(1)));
  }

  expect(table.parabolicIndex.equals(flag)).toBe(true);
  expect(table.classicalRank).toBe(0);
  expect(table.blockSizes).toEqual([1, 1, 1, 1]);
});

it('keeps central-isogeny multiplicities and the distinct actual Levi lattices', () => {
  for (const forms of [
    [api.rootdatum('so', 9), api.rootdatum('pso', 9), api.rootdatum('spin', 9)],
    [api.rootdatum('sp', 8), api.rootdatum('psp', 8), api.rootdatum('csp', 8)],
  ] as const) {
    const tables = forms.map((g) => api.harishChandraInduction(g, [0, 1, 3]));

    for (const [i, table] of tables.entries()) {
      expect(table.scalar).toEqual(tables[0].scalar);
      expect(table.rowNames).toEqual(tables[0].rowNames);
      expect(table.group).toBe(forms[i]);
      expect(table.levi.rank).toBe(forms[i].rank);
      expect(table.levi.simpleroots).toEqual([0, 1, 3].map((r) => forms[i].simpleroots[r]));
      expect(table.levi.simplecoroots).toEqual([0, 1, 3].map((r) => forms[i].simplecoroots[r]));
    }
  }
});

it('retains the full central Frobenius in a mixed Spin Levi', () => {
  const base = api.rootdatum('spin', 9);
  const group = base.product(api.torus(2));
  const action = blockDiagonal(identity(base.rank), [
    [0, -1],
    [1, 0],
  ]);
  const input = new api.RootDatumCoset(group, action);
  const table = api.harishChandraInduction(input, [0, 1, 3]);
  expect(table.group).toBe(group);
  expect(table.coset).toBe(input);
  expect(table.levi.rank).toBe(group.rank);
  expect(table.leviCoset!.W).toBe(table.levi);
  expect(table.leviCoset!.F).toEqual(action);
  expect(table.scalar).toEqual(api.harishChandraInduction(base, [0, 1, 3]).scalar);
});

it('gives the full-group identity in both paired B2/C2 frames', () => {
  for (const group of [api.rootdatum('so', 5), api.rootdatum('sp', 4)]) {
    const table = api.harishChandraInduction(group, [0, 1]);
    expect(table.scalar).toEqual(
      table.scalar.map((_, i) => table.scalar.map((_, j) => BigInt(i === j))),
    );
    expect(table.rowNames).toEqual(table.columnNames);
    expect(table.classicalRank).toBe(2);
    expect(table.blockSizes).toEqual([]);
    expect(table.parabolicIndex.toString()).toBe('1');
  }
});

it('checks a held-out rank-eight cuspidal Levi by signed characters without Green or ICC tables', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  try {
    const group = api.rootdatum('sp', 16);
    const table = api.harishChandraInduction(group, [0, 1, 2, 3, 4, 5, 7]);
    const catalog = api.unipotentCharacters(group);
    const series = catalog.harishChandraSeries.find((s) => s.cuspidalName === 'B_6')!;
    expect(series.relativeRank).toBe(2);
    expect(table.sourceCharacters).toHaveLength(172);
    expect(table.targetCharacters).toHaveLength(255);

    for (const [name, trace] of [
      ['11', -1n],
      ['2', 1n],
    ] as const) {
      const source = table.rowNames.indexOf('B6\\otimes ' + name);
      expect(source).toBeGreaterThanOrEqual(0);
      const expected = Array<bigint>(255).fill(0n);

      for (const [i, pair] of bipartitions(2).entries()) {
        // Direct character inner product on S2, independent of the LR solver.
        const dimension = signedCharacter(pair, [[1, 1], []]);
        const transposition = signedCharacter(pair, [[2], []]);
        expected[series.characterIndices[i]] = (dimension + trace * transposition) / 2n;
      }

      expect(table.scalar[source]).toEqual(expected);
    }

    expect(solve).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
}, 30_000);

it('matches An-Hiss section 6 Case 5 for odd-field Sp6 cuspidal induction coefficientwise', () => {
  // An-Hiss, Restricting unipotent characters in finite symplectic groups,
  // section 6, Case 5: the line Levi's cuspidal Sp4 character has two constituents.
  const table = api.harishChandraInduction(api.rootdatum('sp', 6), [0, 1]);
  const row = table.rowNames.indexOf('B2\\otimes Id');
  const support = table.scalar[row].flatMap((value, j) => (value === 0n ? [] : [j]));
  expect(support).toHaveLength(2);
  expect(support.map((j) => table.scalar[row][j])).toEqual([1n, 1n]);
  expect(
    support.every((j) => {
      const parameter = table.targetCharacters[j].parameter;
      return parameter.kind === 'symbol' && parameter.symbol.defect === 3;
    }),
  ).toBe(true);
  const q = new api.LaurentPolynomial([0, 1]);
  const numerator = q.sub(1).mul(q.pow(3).sub(1));
  const expected = [
    new api.RationalLaurentPolynomial(q.mul(numerator), 2),
    new api.RationalLaurentPolynomial(q.pow(4).mul(numerator), 2),
  ];
  const actual = support
    .map((j) => table.targetCharacters[j].degree)
    .sort((a, b) => a.valuation - b.valuation);
  expect(actual.map(canonicalPolynomial)).toEqual(expected.map(canonicalPolynomial));
});
