import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as classes from '../src/unipotent/green/UnipotentClasses.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyTwistedD2Inventory,
  verifyTwistedD2Classes,
  verifyTwistedD2Characters,
  verifyTwistedD2Values,
  verifyTwistedD2ICC,
} from './fixtures/verify-twisted-d-two.ts';

const fixture = readFixture(
  'twisted-d-two.json',
  new URL('./fixtures/oracles/twisted-d-two.json', import.meta.url),
);
it('pins complete native twisted-D2 oracles and full geometric component descent', () =>
  verifyTwistedD2Inventory(api, fixture));

for (const entry of fixture.cases) {
  const label = `${entry.family} ${entry.variant} p=${entry.characteristic} q=${entry.fieldSize}`;
  it(label + ': pure geometric classes and Springer metadata', () => {
    const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Green blocked');
    });
    const factors = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
      throw new Error('ICC blocked');
    });

    try {
      verifyTwistedD2Classes(api, entry);
    } finally {
      solve.mockRestore();
      factors.mockRestore();
    }
  });
  it(label + ': standalone exact character catalog', () => {
    const cl = vi.spyOn(classes, 'unipotentClasses').mockImplementation(() => {
      throw new Error('Classes blocked');
    });
    const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Green blocked');
    });

    try {
      verifyTwistedD2Characters(api, entry);
    } finally {
      cl.mockRestore();
      solve.mockRestore();
    }
  });

  for (const kind of ['green', 'unipotent'] as const) {
    it(label + `: full ${kind} coefficients in both conventions`, () =>
      verifyTwistedD2Values(api, entry, kind),
    );
  }

  it(label + ': exact ICC and geometric indices', () => verifyTwistedD2ICC(api, entry));
}

it('checks the orbit-A1 flag and character formulas independently of the coupled split table', () => {
  const input = api.rootdatum('so-', 4);
  const uc = api.unipotentClasses(input, 3);
  const green = api.greenTable(uc);
  const values = api.unipotentValues(uc);
  expect(green.scalar.map((r) => r.map((p) => p.toString()))).toEqual([
    ['q^2 + 1', '1', '1'],
    ['-q^2 + 1', '1', '1'],
    ['0', 'q', '-q'],
  ]);
  expect(values.scalar.map((r) => r.map((p) => p.toString()))).toEqual([
    ['q^2', '0', '0'],
    ['1', '1', '1'],
  ]);
  expect(green.cardClass.map((p) => p.evaluate(3).toBigInt())).toEqual([1n, 40n, 40n]);
  expect(green.specialize(9).cardClass.reduce((a, b) => a + b, 0n)).toBe(9n ** 4n);
  expect(api.iccTable(uc).L[1][1].equals(api.q.pow(4).sub(1))).toBe(true);
  expect(api.iccTable(uc, 1).scalar[0][0].equals(1)).toBe(true);
  expect(api.greenTable(api.rootdatum('so', 4)).scalar[0][0].equals(api.q.add(1).pow(2))).toBe(
    true,
  );
});

it('retains geometric V4 and odd representatives for the two Spin rational cosets', () => {
  const input = api.rootdatum('spin-', 4);
  const uc = api.unipotentClasses(input, 3);
  expect(uc.classes.map((c) => c.componentGroupOrder)).toEqual([1, 4]);
  expect(uc.classes[1].componentGroupInvariantFactors).toEqual([2, 2]);
  expect(uc.classes[1].componentFrobenius).toEqual({
    classPermutation: [0, 2, 1, 3],
    characterPermutation: [0, 2, 1, 3],
    stableCharacterIndices: [0, 3],
    twistedClassNames: ['11', '2'],
    twistedClassSizes: [2, 2],
  });
  expect(uc.rationalClassesAt(9)).toEqual([
    [0, 0],
    [1, 0],
    [1, 1],
  ]);
  expect(uc.springerSeries[0].localSystems).toEqual([
    [0, 0],
    [1, 3],
  ]);
  expect(uc.springerSeries[1].localSystems).toEqual([[1, 0]]);
  expect(api.iccTable(uc).localSystems).toEqual([
    [0, 0],
    [1, 3],
  ]);
  expect(api.iccTable(uc, 1).rowNames).toEqual(['2,2^(11,11)']);
  expect(api.greenTable(uc).scalar).toEqual(
    api.greenTable(api.unipotentClasses(api.rootdatum('so-', 4), 3)).scalar,
  );
});

it('keeps actual and almost series distinct and does not flatten the root swap', () => {
  const input = api.rootdatum('pso-', 4);
  const characters = api.unipotentCharacters(input);
  expect(characters.coset).toBe(input);
  expect(characters.harishChandraSeries[0]).toMatchObject({
    relativeRank: 1,
    relativeCartan: [[2]],
    parameterExponents: [2],
  });
  expect(characters.almostHarishChandraSeries[0]).toMatchObject({
    relativeRank: 2,
    relativeCartan: [
      [2, 0],
      [0, 2],
    ],
    relativeFrobenius: [1, 0],
  });
  expect(characters.characters.map((c) => c.degree.toString())).toEqual(['q^2', '1']);
  expect(api.unipotentClasses(input, 3).rationalClassCounts(3)).toEqual([1, 1]);
  expect(() => api.spets(api.rootdatum('sl', 2).product(api.rootdatum('pgl', 2)), [1, 0])).toThrow(
    /integer|integral|unimodular/,
  );

  for (const form of ['so-', 'spin-', 'pso-'] as const) {
    const even = api.unipotentClasses(api.rootdatum(form, 4), 2);
    expect(even.rationalClassNamesAt(4)).toEqual(['1111', '22']);
    expect(api.greenTable(even).scalar.map((r) => r.map((v) => v.toString()))).toEqual([
      ['q^2 + 1', '1'],
      ['-q^2 + 1', '1'],
    ]);
    // ²D₂(q) in characteristic two is A₁(q²).
    const t = api.iccTable(even);
    expect(t.seriesCount).toBe(1);
    expect(t.relativeFrobenius).toEqual([1, 0]);
    expect(t.rowNames).toEqual(['1111', '22']);
    expect(t.scalar.map((r) => r.map(String))).toEqual([
      ['1', '1'],
      ['0', '1'],
    ]);
    expect(t.L.map((r) => r.map(String))).toEqual([
      ['1', '0'],
      ['0', 'q^4 - 1'],
    ]);
    expect(t.omega.map((r) => r.map(String))).toEqual([
      ['1', '1'],
      ['1', 'q^4'],
    ]);
  }
});

it('caches split and interchanging cosets independently on the same actual datum', () => {
  const group = api.rootdatum('so', 4);
  expect(api.unipotentCharacters(group).characters).toHaveLength(4);
  expect(api.unipotentClasses(group, 3).classes).toHaveLength(4);
  const input = api.spets(group, [1, 0]);
  expect(api.unipotentCharacters(input).characters).toHaveLength(2);
  expect(api.unipotentClasses(input, 3).classes).toHaveLength(2);
  expect(api.iccTable(input).scalar).toHaveLength(2);
  expect(api.unipotentCharacters(group).characters).toHaveLength(4);
  expect(api.iccTable(group).scalar).toHaveLength(4);
});
