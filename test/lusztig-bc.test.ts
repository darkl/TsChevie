import { expect, it, vi } from 'vitest';
import { blockDiagonal, identity, multiply } from '../src/algebra/Matrix.js';
import * as api from '../src/index.js';
import { signedCharacter } from '../src/unipotent/classical/characters/SignedCharacters.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../src/unipotent/classical/characters/SymmetricCharacters.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import { classicalRelativeCharacter } from '../src/unipotent/levi/shared/ClassicalLeviCharacters.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { verifyBCLusztigCase, verifyBCLusztigInventory } from './fixtures/verify-lusztig-bc.ts';
const fixture = readFixture(
  'lusztig-bc.json',
  new URL('./fixtures/oracles/lusztig-bc.json', import.meta.url),
);
it('pins complete exact B/C rational-Levi coefficients and paired Frobenius data', () =>
  verifyBCLusztigInventory(fixture));
for (const c of fixture.cases) {
  it(
    `${c.family}${c.parameters} roots=${c.leviSimpleRoots} signed=${c.signedImage} frame=${c.permutation ?? 'standard'}`,
    () => verifyBCLusztigCase(api, c),
    30_000,
  );
}

it('distinguishes the Sp4 Coxeter and central elliptic torus cuspidal signs', () => {
  const cases = [
    [2, -1],
    [-1, -2],
  ].map((image) =>
    fixture.cases.find(
      (c) =>
        c.family === 'sp' && c.parameters[0] === 4 && c.signedImage.join(',') === image.join(','),
    ),
  );
  const expected = [
    [1n, 1n, 0n, 0n, -1n, 1n],
    [1n, 1n, -1n, -1n, 0n, -2n],
  ] as const;
  for (const [i, c] of cases.entries()) {
    const table = api.lusztigInduction(api.rootdatum('sp', 4), [], requiredFixture(c).twistWord);
    const names = table.columnNames;
    const order = ['2.', '.11', '11.', '.2', '1.1', 'B2'].map((name) => names.indexOf(name));
    expect(order.every((j) => j >= 0)).toBe(true);
    expect(order.map((j) => table.scalar[0][j])).toEqual(expected[i]);
  }
});

it('agrees with Harish-Chandra induction and restriction on every split B/C fixture', () => {
  const hc = readFixture(
    'harish-chandra-bc.json',
    new URL('./fixtures/oracles/harish-chandra-bc.json', import.meta.url),
  );

  for (const c of hc.cases) {
    const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    const actual = api.lusztigInduction(group, c.leviSimpleRoots);
    const expected = api.harishChandraInduction(group, c.leviSimpleRoots);
    expect(actual.scalar).toEqual(expected.scalar);
    expect(actual.rowNames).toEqual(expected.rowNames);
    expect(actual.columnNames).toEqual(expected.columnNames);
    expect(actual.sourceCharacters.map((c) => canonicalPolynomial(c.degree))).toEqual(
      expected.sourceCharacters.map((c) => canonicalPolynomial(c.degree)),
    );
    expect(actual.degreeIndex.equals(expected.parabolicIndex)).toBe(true);
    expect(api.lusztigRestriction(group, c.leviSimpleRoots).scalar).toEqual(
      api.harishChandraRestriction(group, c.leviSimpleRoots).scalar,
    );
  }
}, 30_000);

it('checks positive and negative even GL block cycles by direct power-sum character inner products', () => {
  for (const negative of [false, true]) {
    const c = requiredFixture(
      fixture.cases.find(
        (c) =>
          c.family === 'sp' &&
          c.parameters[0] === 8 &&
          c.classicalRank === 0 &&
          c.factors.length === 1 &&
          c.factors[0].extensionDegree === 2 &&
          (c.factors[0].unitary === true) === negative &&
          c.permutation === null,
      ),
    );
    const group = api.rootdatum('sp', 8);
    const table = api.lusztigInduction(group, c.leviSimpleRoots, c.twistWord);
    const catalog = api.unipotentCharacters(group);

    for (const [sourceIndex, source] of table.sourceCharacters.entries()) {
      expect(source.parameter.kind).toBe('product');

      if (source.parameter.kind !== 'product') {
        throw new Error('Expected a rational Levi tensor');
      }

      const parameter = source.parameter.factors[0];

      if (parameter.kind !== 'partition') {
        throw new Error('Expected a GL/U partition');
      }

      for (const family of catalog.families) {
        for (const [i, almostIndex] of family.characterIndices.entries()) {
          const actual = family.characterIndices.reduce(
            (sum, j, k) => sum.add(family.fourier[i][k].mul(table.scalar[sourceIndex][j])),
            new api.Rational(0),
          );
          const target = classicalRelativeCharacter(catalog.characters[almostIndex].parameter);
          let expected = new api.Rational(0);

          if (target.defect === 1) {
            for (const rho of integerPartitions(2)) {
              const positive = rho.filter((r) => !negative || r % 2 === 0).map((r) => 2 * r);
              const minus = rho.filter((r) => negative && r % 2 !== 0).map((r) => 2 * r);
              expected = expected.add(
                new api.Rational(
                  symmetricCharacter(parameter.parts, rho) *
                    signedCharacter(target.pair, [positive, minus]),
                  partitionCentralizer(rho),
                ),
              );
            }
          }

          if (negative && (source.A / 2) % 2 !== 0) {
            expected = expected.neg();
          }

          expect(actual.equals(expected)).toBe(true);
        }
      }
    }
  }
});

it('uses the preferred signed-defect phases recorded independently by Julia', () => {
  for (const c of fixture.cases.filter((c) => c.classicalRank >= 2)) {
    const negativeSize = c.factors
      .filter((f) => f.unitary === true)
      .reduce((sum, f) => sum + f.size, 0);
    const defects = [
      ...new Set(
        c.factorCharacters[0].map((x) => {
          if (x.parameter.kind !== 'symbol') {
            throw new Error('Expected classical symbol');
          }
          return x.parameter.symbol[0].length - x.parameter.symbol[1].length;
        }),
      ),
    ];
    const expected = defects.map((d) => {
      if ((((d - 1) / 2) * negativeSize) % 2 === 0) {
        return '1';
      }

      return '-1';
    });
    expect(c.comparisonScalars).toEqual(expected);
  }
});

it('retains the Spin lattice, central Frobenius, within-Levi normalization and cache identity', () => {
  const base = api.rootdatum('spin', 9);
  const group = base.product(api.torus(2));
  const action = blockDiagonal(identity(base.rank), [
    [0, -1],
    [1, 0],
  ]);
  const input = new api.RootDatumCoset(group, action);
  const c = requiredFixture(
    fixture.cases.find((c) => c.family === 'spin' && c.parameters[0] === 9),
  );
  const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
  const twist = c.twistWord.reduce(
    (m, i) => multiply(m, group.reflectionMatrices[i]),
    identity(group.rank),
  );
  expect(table.group).toBe(group);
  expect(table.coset).toBe(input);
  expect(table.levi.rank).toBe(group.rank);
  expect(table.leviCoset.F).toEqual(multiply(twist, action));
  expect(table.scalar).toEqual(api.lusztigInduction(base, c.leviSimpleRoots, c.twistWord).scalar);
  const inner = api.lusztigInduction(input, c.leviSimpleRoots, [
    c.leviSimpleRoots[0],
    ...c.twistWord,
  ]);
  expect(inner.scalar).toEqual(table.scalar);
  expect(inner.leviCoset.F).toEqual(table.leviCoset.F);
  expect(api.lusztigInduction(input, [...c.leviSimpleRoots].reverse(), c.twistWord)).toBe(table);
  expect(Reflect.set(table.classicalRoots!, '0', -1)).toBe(false);
});

it('checks a held-out rank-eight elliptic torus without Green or ICC construction', () => {
  const green = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  try {
    const group = api.rootdatum('sp', 16);
    const table = api.lusztigInduction(group, [], [7, 6, 5, 4, 3, 2, 1, 0]);
    const catalog = api.unipotentCharacters(group);
    expect(table.factors).toEqual([
      { blocks: [0, 1, 2, 3, 4, 5, 6, 7], size: 1, extensionDegree: 8, unitary: true },
    ]);
    expect(table.scalar).toHaveLength(1);
    expect(table.columnNames).toHaveLength(255);
    expect(table.scalar[0].reduce((sum, c) => sum + c * c, 0n)).toBe(16n);

    for (const family of catalog.families) {
      for (const [i, index] of family.characterIndices.entries()) {
        const relative = classicalRelativeCharacter(catalog.characters[index].parameter);
        let expected = 0n;

        if (relative.defect === 1) {
          expected = signedCharacter(relative.pair, [[], [8]]);
        }

        const actual = family.characterIndices.reduce(
          (sum, j, k) => sum.add(family.fourier[i][k].mul(table.scalar[0][j])),
          new api.Rational(0),
        );
        expect(actual.toBigInt()).toBe(expected);
      }
    }

    expect(green).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
}, 30_000);

it('validates classical and whole-block normalizers and retains the Coxeter facade', () => {
  const group = api.rootdatum('sp', 8);
  expect(() => api.lusztigInduction(group, [0], [1])).toThrow(/classical Levi segment/);
  expect(() => api.lusztigInduction(group, [1], [0])).toThrow(/uniform sign/);
  expect(() => api.lusztigInduction(group, [1, 3], [2])).toThrow(/whole equal-sized/);
  const W = new api.Coxeter('B', 3);
  expect(api.lusztigInduction(W, [], [0])).toBe(api.lusztigInduction(W.datum, [], [0]));
  expect(new api.LusztigTable(W, [], [0]).scalar).toBe(api.lusztigInduction(W, [], [0]).scalar);
});
