import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { characteristicPolynomial } from '../src/algebra/CharacteristicPolynomial.js';
import { familySymbolicOrdinaryGreenRow } from '../src/unipotent/green/ClassProviders.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyFactorCycleTableCase,
  verifyFactorCycleTableInventory,
  verifyFactorCycleICC,
  verifyFactorCycleCharacters,
} from './fixtures/verify-factor-cycle-tables.ts';

const fixture = readFixture(
  'factor-cycle-tables.json',
  new URL('./fixtures/oracles/factor-cycle-tables.json', import.meta.url),
);

it('classifies noncommuting symbolic return words with a genuine unitary return twist', () => {
  const H = api.rootdatum('pgl', 3);
  const input = api.spets(H.product(H), [2, 3, 1, 0]);
  const uc = api.unipotentClasses(input, 2);
  const table = api.greenTable(uc);
  const cases = [
    {
      word: [0, 2, 3],
      name: '3',
      order: api.q.pow(4).sub(api.q.pow(2)).add(1),
      degree: api.q.pow(6).neg().sub(api.q.pow(4)).add(api.q.pow(2)).add(1),
    },
    {
      word: [0, 3, 2],
      name: '111',
      order: api.q.pow(2).add(1).pow(2),
      degree: api.q.pow(6).neg().add(api.q.pow(4).mul(2)).sub(api.q.pow(2).mul(2)).add(1),
    },
  ];
  for (const c of cases) {
    // Independently det(qF_T-I) identifies the return torus; its signed p'-index
    // in SU3(q^2) fixes the identity Green value without a numerical field sample.
    expect(characteristicPolynomial(api.subspets(input, [], c.word).F)).toEqual(c.order);
    const row = familySymbolicOrdinaryGreenRow(uc, c.word);
    expect(table.rowNames[row]).toBe(c.name);
    expect(table.scalar[row][0].equals(c.degree)).toBe(true);
  }
});

it('pins the exact cycle-table provenance and complete case inventory', () => {
  verifyFactorCycleTableInventory(fixture);
});

for (const c of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(c.name + ': exact ' + kind + ' coefficients in both column bases', () => {
      verifyFactorCycleTableCase(api, c, kind);
    });
  }
  it(c.name + ': exact ICC and full geometric metadata', () => {
    verifyFactorCycleICC(api, c);
  });
  it(c.name + ': standalone return-factor character catalog', () => {
    verifyFactorCycleCharacters(api, c);
  });
}

it('keeps the native values metadata correction explicit in the exact oracle', () => {
  expect(fixture.cases[0].native.zeroCentralSeries).toEqual([1]);
  expect(fixture.cases[1].native.zeroCentralSeries).toEqual([1, 2]);
  expect(fixture.cases[4].native.zeroCentralSeries).toEqual([]);
});

it('retains the full C3 x C3 local-system indices as the field action changes', () => {
  const G = api.rootdatum('sl', 3).product(api.rootdatum('sl', 3));
  const input = api.spets(G, [2, 3, 0, 1]);
  const uc = api.unipotentClasses(input, 2);
  expect(uc.classes).toHaveLength(9);
  expect(uc.classes[8].componentGroupOrder).toBe(9);
  expect(
    uc
      .springerSeriesAt(2)
      .slice(1)
      .map((s) => s.localSystems),
  ).toEqual([[[8, 5]], [[8, 7]]]);
  expect(
    uc
      .springerSeriesAt(4)
      .slice(1)
      .map((s) => s.localSystems),
  ).toEqual([[[8, 4]], [[8, 8]]]);
  expect(
    uc
      .springerSeriesAt(2)
      .slice(1)
      .map((s) => s.centralCharacter),
  ).toEqual([
    [
      { order: 3, exponent: 1 },
      { order: 3, exponent: 2 },
    ],
    [
      { order: 3, exponent: 2 },
      { order: 3, exponent: 1 },
    ],
  ]);
  const icc = api.iccTable(uc, 1, { exact: true, fieldSize: 2 });
  expect(() => icc.specialize(4)).toThrow(/geometric.*descent branch/);
  expect(() => icc.specialize(8)).not.toThrow();
});

it('keeps odd half-powers for a length-three orbit and the full geometric C2 cubed', () => {
  const H = api.rootdatum('sl', 2);
  const input = api.spets(H.product(H).product(H), [1, 2, 0]);
  const uc = api.unipotentClasses(input, 3);
  expect(uc.classes).toHaveLength(8);
  expect(uc.classes[7].componentGroupOrder).toBe(8);
  expect(uc.springerSeriesAt(3)[1].localSystems).toEqual([[7, 0]]);
  expect(uc.springerSeriesAt(3)[0].localSystems.at(-1)).toEqual([7, 7]);
  const table = api.greenTable(uc, { exact: true, fieldSize: 3 });
  expect(table.scalar[2][1].toCanonical(1)).toEqual([[3, ['1']]]);
  const value = table.specialize(3).scalar[2][1];
  expect(value.a.toBigInt()).toBe(0n);
  expect(value.b.toBigInt()).toBe(3n);
  expect(value.radicand).toBe(3n);
});

it('constructs class and standalone-character metadata without any Green factorization', async () => {
  const kernel = await import('../src/unipotent/green/GreenKernel.js');
  const { vi } = await import('vitest');
  const blocked = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green factorization blocked');
  });
  try {
    const H = api.rootdatum('sl', 3);
    const input = api.spets(H.product(H), [2, 3, 0, 1]);
    const uc = api.unipotentClasses(input, 2);
    expect(uc.springerSeriesAt(2)).toHaveLength(3);
    expect(uc.rationalClassesAt(2)).toHaveLength(5);
    expect(api.unipotentCharacters(input).characters).toHaveLength(3);
    expect(blocked).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('retains a paired ambient lattice change and its full conjugated Frobenius', () => {
  const c = fixture.cases.find((entry) => entry.name === 'sl3-pair-q2');
  if (c === undefined) {
    throw new Error('Missing exact lattice control');
  }
  const multiply = (a: readonly (readonly number[])[], b: readonly (readonly number[])[]) =>
    a.map((r) => b[0].map((_, j) => r.reduce((n, v, k) => n + v * b[k][j], 0)));
  const basis = Array.from({ length: c.rank }, (_, i) =>
    Array.from({ length: c.rank }, (_, j) => Number(i === j)),
  );
  const inverse = basis.map((r) => [...r]);
  basis[0][c.rank - 1] = 1;
  inverse[0][c.rank - 1] = -1;
  const dual = basis[0].map((_, i) => basis.map((r) => r[i]));
  const G = new api.RootDatum(multiply(c.simpleRoots, inverse), multiply(c.simpleCoroots, dual));
  const F = new api.RootDatumCoset(G, multiply(multiply(basis, c.F), inverse));
  const table = api.greenTable(api.unipotentClasses(F, 2), { exact: true, fieldSize: 2 });
  expect(table.scalar.map((r) => r.map((p) => p.toCanonical(24)))).toEqual(c.native.green);
  expect(table.uc.group).toBe(G);
  expect(table.uc.coset).toBe(F);
});

it('transports a shared residue choice separately to even and odd return degrees', async () => {
  const { ProductValues } = await import('../src/unipotent/products/ProductValues.js');
  const { finiteField } = await import('../src/unipotent/FiniteField.js');
  const uc = api.unipotentClasses(api.rootdatum('G2'), 5);
  const provider = new ProductValues([uc, uc], finiteField(5, 5), [2, 1]);
  expect(provider.residue()).toBe(2);
  const matrix = provider.exactTable('unipotent', provider.residue());
  const a = api.unipotentValues(uc, { exact: true, fieldSize: 25 });
  const b = api.unipotentValues(uc, { exact: true, fieldSize: 5, qMod3: 2 });
  const at25 = a.specialize(25);
  const at5 = b.specialize(5);
  for (const [r, [ra, rb]] of provider.rowParameters('unipotent').factorRows!.entries()) {
    for (const [j, [support, component]] of provider.rationalClasses.entries()) {
      const left = Math.floor(support / uc.classes.length);
      const right = support % uc.classes.length;
      const width = 1 + Math.max(...b.classes.filter(([s]) => s === right).map(([, c]) => c));
      const ca = a.classes.findIndex(([s, c]) => s === left && c === Math.floor(component / width));
      const cb = b.classes.findIndex(([s, c]) => s === right && c === component % width);
      expect(ca).toBeGreaterThanOrEqual(0);
      expect(cb).toBeGreaterThanOrEqual(0);
      // Supplemental specialization checks the two residue branches against
      // their separately validated factor APIs; symbolic parity is pinned above.
      expect(matrix[r][j].evaluate(5).toBigInt()).toBe(
        at25.scalar[ra][ca].toBigInt() * at5.scalar[rb][cb].toBigInt(),
      );
    }
  }
});
