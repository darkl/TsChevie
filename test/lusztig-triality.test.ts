import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { blockDiagonal, identity, multiply, type Matrix } from '../src/algebra/Matrix.js';
import * as green from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import {
  verifyTrialityLusztigCase,
  verifyTrialityLusztigInventory,
} from './fixtures/verify-lusztig-triality.ts';

const fixture = readFixture('lusztig-triality.json', new URL('./fixtures/oracles/lusztig-triality.json', import.meta.url));

it('pins every triality torus and both nonsplit proper Levi maps exactly', () => {
  verifyTrialityLusztigInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.family} orientation=${c.orientation} ${c.kind} torus=${c.torusIndex} frame=${c.permutation ?? 'standard'} within=${c.within}`, () => {
    verifyTrialityLusztigCase(api, c);
  });
}

it('distinguishes the signed central-node and arm-orbit inductions in both orientations', () => {
  for (const orientation of [0, 1]) {
    for (const [kind, trivial, steinberg] of [
      ['central-nonsplit', [1n, 0n, 0n, -1n, 0n, -1n, 0n, -1n], [0n, -1n, 0n, 1n, 1n, 0n, 0n, 1n]],
      ['arms-nonsplit', [1n, 0n, 0n, -1n, -1n, 0n, 0n, -1n], [0n, -1n, 0n, 1n, 0n, 1n, 0n, 1n]],
    ] as const) {
      const c = fixture.cases.find(
        (c) =>
          c.family === '3D4' &&
          c.orientation === orientation &&
          c.kind === kind &&
          c.permutation === null &&
          !c.within,
      )!;
      const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
      const input = new api.RootDatumCoset(group, c.F);
      const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
      expect(table.scalar).toEqual([steinberg, trivial]);
    }
  }
});

it('agrees with every checked triality standard Harish-Chandra map', () => {
  const hc = readFixture('harish-chandra-triality.json', new URL('./fixtures/oracles/harish-chandra-triality.json', import.meta.url));

  for (const c of hc.cases) {
    const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    const input = new api.RootDatumCoset(group, c.F);
    const induction = api.lusztigInduction(input, c.leviSimpleRoots);
    const standard = api.harishChandraInduction(input, c.leviSimpleRoots);
    expect(induction.scalar).toEqual(standard.scalar);
    expect(induction.degreeIndex.equals(standard.parabolicIndex)).toBe(true);
    expect(induction.sourceCharacters.map((x) => x.degree)).toEqual(
      standard.sourceCharacters.map((x) => x.degree),
    );
    expect(induction.targetCharacters).toEqual(standard.targetCharacters);
    expect(induction.leviCoset.F).toEqual(standard.leviCoset!.F);
  }
});

// Newton identities on the actual four-dimensional root span give det(qI-F)
// independently of both preferred character values and the oracle's order code.
function rootDeterminant(group: api.RootDatum, action: Matrix): api.LaurentPolynomial {
  const positions = new Map(group.roots.map((root, i) => [root.join(','), i]));
  const matrix = multiply(group.simpleroots, action).map(
    (row) => group.rootdec[positions.get(row.join(','))!],
  );
  const coefficients: bigint[] = [1n];
  const traces: bigint[] = [];
  let power = identity(matrix.length);

  for (let k = 1; k <= matrix.length; k++) {
    power = multiply(power, matrix);
    traces.push(power.reduce((sum, row, i) => sum + BigInt(row[i]), 0n));
    let numerator = 0n;

    for (let j = 1; j <= k; j++) {
      numerator -= coefficients[k - j] * traces[j - 1];
    }

    expect(numerator % BigInt(k)).toBe(0n);
    coefficients.push(numerator / BigInt(k));
  }

  return new api.LaurentPolynomial(coefficients.reverse());
}

it('checks all seven torus degree indices against the actual root determinants', () => {
  const q = api.q;
  const order = q
    .pow(2)
    .sub(1)
    .mul(q.pow(6).sub(1))
    .mul(q.pow(8).add(q.pow(4)).add(1));
  const phi3 = q.pow(2).add(q).add(1);
  const phi6 = q.pow(2).sub(q).add(1);
  const determinants = [
    q.pow(2).sub(1).mul(phi6),
    q.sub(1).pow(2).mul(phi3),
    q.add(1).pow(2).mul(phi6),
    q.pow(2).sub(1).mul(phi3),
    q.pow(4).sub(q.pow(2)).add(1),
    phi3.pow(2),
    phi6.pow(2),
  ];

  for (const c of fixture.cases.filter((c) => c.kind === 'torus')) {
    const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    const input = new api.RootDatumCoset(group, c.F);
    const table = api.lusztigInduction(input, [], c.twistWord);
    const determinant = rootDeterminant(group, table.leviCoset.F);
    expect(determinant.equals(determinants[c.torusIndex])).toBe(true);
    expect(table.degreeIndex.mul(determinant).equals(order.mul(determinant.coefficient(0)))).toBe(
      true,
    );
  }
});

it('keeps both full Frobenius orientations and actual Spin lattices independently of value tables', () => {
  const solve = vi.spyOn(green, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  const a2 = readFixture('lusztig-triality-a2.json', new URL('./fixtures/oracles/lusztig-triality-a2.json', import.meta.url));

  try {
    for (const c of [...fixture.cases, ...a2.cases].filter(
      (c) => c.family === '3D4sc' && c.permutation === null,
    )) {
      const base = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
      const group = base.product(api.torus(2));
      const central = [
        [0, -1],
        [1, 0],
      ] as const;
      const input = new api.RootDatumCoset(group, blockDiagonal(c.F, central));
      const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
      const plain = api.lusztigInduction(
        new api.RootDatumCoset(base, c.F),
        c.leviSimpleRoots,
        c.twistWord,
      );
      expect(input.order).toBe(12);
      expect(table.coset).toBe(input);
      expect(table.group).toBe(group);
      expect(table.levi.rank).toBe(6);
      expect(table.leviCoset.F).toEqual(blockDiagonal(c.leviFrobenius, central));
      expect(table.scalar).toEqual(plain.scalar);
      expect(table.degreeIndex.equals(plain.degreeIndex)).toBe(true);
      expect(api.lusztigInduction(input, [...c.leviSimpleRoots].reverse(), c.twistWord)).toBe(
        table,
      );
      expect(Object.isFrozen(table.blockRoots) && table.blockRoots.every(Object.isFrozen)).toBe(
        true,
      );
    }

    expect(solve).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('normalizes within-Levi factors and validates the geometric root subsystem', () => {
  for (const c of fixture.cases.filter((c) => c.within)) {
    const plain = fixture.cases.find(
      (x) =>
        x.family === c.family &&
        x.kind === c.kind &&
        x.orientation === c.orientation &&
        x.permutation === c.permutation &&
        !x.within,
    )!;
    const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    const input = new api.RootDatumCoset(group, c.F);
    const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
    const other = api.lusztigInduction(input, plain.leviSimpleRoots, plain.twistWord);
    expect(table.scalar).toEqual(other.scalar);
    expect(table.leviCoset.F).toEqual(other.leviCoset.F);
  }

  const input = api.rootdatum('3D4');
  const roots = input.W.components[0].indices;
  expect(() => api.lusztigInduction(input, [roots[2]], [roots[0]])).toThrow(/preserve the roots/);
  expect(() => api.lusztigInduction(input, [roots[0]])).toThrow(/preserve the roots/);
  const orderTwo = api.rootdatum('2D', 4);
  expect(api.lusztigInduction(orderTwo).coset).toBe(orderTwo);
  const full = api.lusztigInduction(input, roots, [roots[0], roots[2]]);
  expect(full.scalar).toEqual(api.harishChandraInduction(input, roots).scalar);
  expect(full.leviCoset.F).toEqual(input.F);
});
