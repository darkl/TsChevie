import { describe, expect, it } from 'vitest';
import {
  RootDatum,
  cartanmat,
  coxgroup,
  derived_datum,
  intermediate_group,
  rootdatum,
  supportedRootData,
  torus,
} from '../src/index.js';

const strings = (a: readonly (readonly { toString(): string }[])[]) =>
  a.map((r) => r.map((x) => x.toString()));

it('retains named-constructor order and frozen registry discovery through the public facade', () => {
  expect(supportedRootData).toEqual([
    'gl',
    'sl',
    'pgl',
    'sp',
    'psp',
    'csp',
    'so',
    'pso',
    'spin',
    'cso',
    'gspin',
    'gpin',
    'halfspin',
    'tgl',
    'slmod',
    'E6',
    'E7',
    'E8',
    'E6sc',
    'E7sc',
    'F4',
    'G2',
    'CE6',
    'CE7',
    '2F4',
    '2G2',
    'u',
    'su',
    'psu',
    '2A',
    '2D',
    'so-',
    'pso-',
    'spin-',
    'gspin-',
    'gpin-',
    '3gpin8',
    '3D4',
    'triality',
    '3D4sc',
    '2E6',
    '2E6sc',
    '2CE6',
  ]);
  expect(Object.isFrozen(supportedRootData)).toBe(true);
});

describe('CHEVIE root data in the full character and cocharacter lattices', () => {
  it('distinguishes adjoint and simply connected forms', () => {
    const ad = coxgroup('A', 2),
      sc = coxgroup('A', 2, { sc: true });
    expect(ad.simpleroots).toEqual([
      [1, 0],
      [0, 1],
    ]);
    expect(ad.simplecoroots).toEqual([
      [2, -1],
      [-1, 2],
    ]);
    expect(sc.simpleroots).toEqual([
      [2, -1],
      [-1, 2],
    ]);
    expect(sc.simplecoroots).toEqual([
      [1, 0],
      [0, 1],
    ]);
    expect(ad.rootLattice.quotient).toEqual({ freeRank: 0, torsion: [] });
    expect(ad.corootLattice.quotient).toEqual({ freeRank: 0, torsion: [3n] });
    expect(sc.rootLattice.quotient.torsion).toEqual([3n]);
    expect(sc.corootLattice.quotient.torsion).toEqual([]);
    expect(strings(ad.weights)).toEqual([
      ['2/3', '1/3'],
      ['1/3', '2/3'],
    ]);
    expect(strings(sc.weights)).toEqual([
      ['1', '0'],
      ['0', '1'],
    ]);
  });

  it('preserves GL3 ambient roots, coroots, and central torus', () => {
    const G = rootdatum('gl', 3);
    expect(G.rank).toBe(3);
    expect(G.semisimpleRank).toBe(2);
    expect(G.cartan).toEqual(cartanmat('A', 2));
    expect(G.simpleroots).toEqual([
      [1, -1, 0],
      [0, 1, -1],
    ]);
    expect(G.roots).toEqual([
      [1, -1, 0],
      [0, 1, -1],
      [1, 0, -1],
      [-1, 1, 0],
      [0, -1, 1],
      [-1, 0, 1],
    ]);
    expect(G.coroots).toEqual(G.roots);
    expect(G.reflectionMatrices[0]).toEqual([
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ]);
    expect(G.centralCocharacters.basis).toEqual([[1, 1, 1]]);
    expect(G.rootLattice.quotient).toEqual({ freeRank: 1, torsion: [] });
    expect(G.rootLattice.contains([1, 0, -1])).toBe(true);
    expect(G.rootLattice.contains([1, 0, 0])).toBe(false);
    expect(derived_datum(G).rootLattice.quotient.torsion).toEqual([3n]);
  });

  it('constructs and dualizes nonsymmetric Cartan data with the correct transpose', () => {
    const G = coxgroup('B', 3, { sc: true });
    expect(G.simpleroots).toEqual([
      [2, -1, 0],
      [-2, 2, -1],
      [0, -1, 2],
    ]);
    expect(G.cartan).toEqual(cartanmat('B', 3));
    expect(G.dual().cartan).toEqual(cartanmat('C', 3));
    expect(G.dual().dual().roots).toEqual(G.roots);
    for (let i = 0; i < G.roots.length; i++) {
      expect(G.roots[i].reduce((s, x, j) => s + x * G.coroots[i][j], 0)).toBe(2);
    }
  });

  it.each([
    'gl',
    'sl',
    'pgl',
    'sp',
    'psp',
    'csp',
    'so',
    'pso',
    'spin',
    'gpin',
    'cso',
    'halfspin',
  ] as const)('constructs named %s data without dropping ambient dimensions', (name) => {
    const G = rootdatum(name, 8);
    expect(G.roots[0]).toHaveLength(G.rank);
    expect(G.coroots[0]).toHaveLength(G.rank);
    expect(G.cartan).toHaveLength(G.semisimpleRank);
    expect(G.rootLattice.rank).toBe(G.semisimpleRank);
    expect(G.corootLattice.rank).toBe(G.semisimpleRank);
  });

  it('keeps both central directions in even-dimensional GPin and the CE7 coupling', () => {
    expect(rootdatum('gpin', 8).rank).toBe(6);
    expect(rootdatum('gpin', 8).centralCocharacters.rank).toBe(2);
    expect(rootdatum('CE7').rank).toBe(8);
    expect(rootdatum('CE7').rootLattice.quotient.freeRank).toBe(1);
  });

  it('constructs intermediate isogenies using coweights, independently of input form', () => {
    const G = intermediate_group(coxgroup('A', 3), 1);
    expect(G.rootLattice.quotient.torsion).toEqual([2n]);
    expect(G.corootLattice.quotient.torsion).toEqual([2n]);
    expect(intermediate_group(coxgroup('A', 3)).rootLattice.quotient.torsion).toEqual([4n]);
    expect(intermediate_group(coxgroup('A', 3), 0).rootLattice.quotient.torsion).toEqual([]);
  });

  it('represents empty root data with their ambient torus rank', () => {
    const T = torus(3);
    expect(T.rank).toBe(3);
    expect(T.semisimpleRank).toBe(0);
    expect(T.roots).toEqual([]);
    expect(T.centralCocharacters.basis).toEqual([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ]);
    expect(T.rootLattice.quotient).toEqual({ freeRank: 3, torsion: [] });
    expect(rootdatum('gl', 1).rank).toBe(1);
  });

  it('rejects malformed, nonintegral, nonfinite, and dependent root data', () => {
    expect(() => new RootDatum([[1, 0]], [[2]])).toThrow();
    expect(() => new RootDatum([[0.5]], [[4]])).toThrow(/integer/);
    expect(
      () =>
        new RootDatum(
          [
            [1, 0],
            [1, 0],
          ],
          [
            [2, 0],
            [2, 0],
          ],
        ),
    ).toThrow();
    expect(() => rootdatum('unknown', 3)).toThrow(/supported/i);
    expect(() => rootdatum('halfspin', 6)).toThrow();
    expect(() => rootdatum('gl', 0)).toThrow();
  });
});

it('keeps large root data exact when the Weyl order exceeds safe number precision', () => {
  const G = rootdatum('gl', 20);
  expect(G.rank).toBe(20);
  expect(G.orderBigInt).toBe(2432902008176640000n);
  expect(() => G.order).toThrow(/precision/);
});

it('retains CHEVIE return kinds for the split rank-one special cases', () => {
  expect(rootdatum('2A', 1)).toBeInstanceOf(RootDatum);
  expect(rootdatum('psu', 2)).toBeInstanceOf(RootDatum);
});

it.each([
  ['so', 8, [2n], [2n]],
  ['spin', 8, [2n, 2n], []],
  ['pso', 8, [], [2n, 2n]],
  ['halfspin', 8, [2n], [2n]],
] as const)('%s%d retains both finite lattice quotients', (name, n, root, coroot) => {
  const G = rootdatum(name, n);
  expect(G.rootLattice.quotient.torsion).toEqual(root);
  expect(G.corootLattice.quotient.torsion).toEqual(coroot);
});

it('checks named constructor arity and excludes inherited object properties', () => {
  expect(() => rootdatum('gl')).toThrow();
  expect(() => rootdatum('E6', 4)).toThrow();
  expect(() => rootdatum('toString')).toThrow();
  expect(() => rootdatum('constructor')).toThrow();
});

it('allows negative coprime tgl parameters and retains the central dimension', () => {
  const G = rootdatum('tgl', 3, -1);
  expect(G.cartan).toEqual(cartanmat('A', 2));
  expect(G.centralCocharacters.rank).toBe(1);
});

it('retains the full product lattice and its derived datum', () => {
  const G = rootdatum('sl', 2).product(rootdatum('gl', 3)).product(torus(1));
  expect(G.rank).toBe(5);
  expect(G.semisimpleRank).toBe(3);
  expect(G.centralCocharacters.rank).toBe(2);
  expect(G.rootLattice.quotient).toEqual({ freeRank: 2, torsion: [2n] });
  const D = derived_datum(G);
  expect(D.rank).toBe(3);
  expect(D.order).toBe(12);
  expect(D.rootLattice.quotient.torsion).toEqual([6n]);
  expect(D.corootLattice.quotient.torsion).toEqual([]);
});

it('constructs adjoint data from a Cartan matrix and empty data with an explicit ambient rank', () => {
  expect(rootdatum(cartanmat('A', 2)).roots).toEqual(coxgroup('A', 2).roots);
  expect(rootdatum([], [], { rank: 3 }).centralCocharacters.rank).toBe(3);
  expect(derived_datum(torus(3)).rank).toBe(0);
});

it('keeps large integral embeddings exact through coroot reflection and kernel reduction', () => {
  const a = 70_000_001;
  const R = [
    [a, a - 1, a, a - 1],
    [a, a + 1, 87_500_002, 52_500_002],
  ] as const;
  const CR = [
    [a, a, -a + 2, -a - 2],
    [-2, 2, 0, 0],
  ] as const;
  const G = new RootDatum(R, CR);
  expect(G.cartan).toEqual([
    [2, -1],
    [-2, 2],
  ]);
  // The cross pairing is -1; floating point summation incorrectly gives zero.
  expect(G.coroots.slice(0, G.N)).toEqual([
    CR[0],
    CR[1],
    CR[0].map((x, i) => 2 * x + CR[1][i]),
    CR[0].map((x, i) => x + CR[1][i]),
  ]);
  expect(G.centralCocharacters.rank).toBe(2);
  expect(G.centralCocharacters.quotient.torsion).toEqual([]);
  expect(G.corootLattice.saturation().quotient.torsion).toEqual([]);
  const D = derived_datum(G);
  expect(D.cartan).toEqual(G.cartan);
  expect(D.rank).toBe(2);
  for (const vector of G.centralCocharacters.basis) {
    for (const root of R) {
      expect(root.reduce((s, x, i) => s + BigInt(x) * BigInt(vector[i]), 0n)).toBe(0n);
    }
  }
});
