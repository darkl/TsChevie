import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as classical from '../src/unipotent/classical/ClassicalFamily.js';
import { SpinValues } from '../src/unipotent/classical/isogeny/SpinValues.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  representativeICCDCases,
  verifyICCDInventory,
  verifyICCDSeries,
} from './fixtures/verify-icc-d.ts';
const fixture = readFixture(
  'icc-d.json',
  new URL('./fixtures/oracles/icc-d.json', import.meta.url),
);
const canonicalMatrix = (matrix: readonly (readonly api.ValuePolynomial[])[]) =>
  matrix.map((row) => row.map(canonicalPolynomial));

it('shares D and Spin ICC factors with Green tables while keeping value transforms lazy', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green transform blocked');
  });
  const values = vi.spyOn(classical, 'classicalValueData').mockImplementation(() => {
    throw new Error('Classical values blocked');
  });
  const spin = vi.spyOn(SpinValues.prototype, 'exactTable').mockImplementation(() => {
    throw new Error('Spin values blocked');
  });
  try {
    const so = api.rootdatum('so', 8);
    const principal = api.iccTable(api.rootdatum('pso', 8));
    expect(solve).toHaveBeenCalledTimes(1);
    expect(api.iccTable(so).scalar).toBe(principal.scalar);
    api.iccTable(so, 1);
    expect(solve).toHaveBeenCalledTimes(2);
    const half = api.iccTable(api.rootdatum('halfspin', 8), 1);
    const spinGroup = api.rootdatum('spin', 8);
    expect(api.iccTable(spinGroup, 2).scalar).toBe(half.scalar);
    expect(api.iccTable(spinGroup, 3).scalar).toBe(half.scalar);
    expect(solve).toHaveBeenCalledTimes(3);
    transform.mockRestore();
    values.mockRestore();
    spin.mockRestore();
    api.greenTable(spinGroup, { exact: true });
    api.unipotentValues(spinGroup);
    expect(solve).toHaveBeenCalledTimes(3);
    const next = api.rootdatum('so', 10);
    api.greenTable(next, { exact: true });
    const count = solve.mock.calls.length;
    api.iccTable(next, 0);
    api.iccTable(next, 1);
    expect(solve).toHaveBeenCalledTimes(count);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of representativeICCDCases(fixture.cases)) {
  for (const s of entry.series) {
    it(
      `representative ICC ${entry.family} D${entry.rank} orientation=${entry.orientation} p=${entry.characteristic} Q=${entry.constructorField} series ${s.series}: exact coefficients`,
      () => verifyICCDSeries(api, entry, s),
      60000,
    );
  }
}

it('retains both type-D degenerate Weyl labels and their distinct geometric supports', () => {
  const t = api.iccTable(api.rootdatum('pso', 8));
  expect(t.columnNames.slice(0, 2)).toEqual(['11+', '11-']);
  expect(t.columnNames.filter((name) => name.endsWith('+'))).toEqual(['11+', '2+']);
  expect(t.columnNames.filter((name) => name.endsWith('-'))).toEqual(['11-', '2-']);
  const [a, b] = t.localSystems.slice(0, 2);
  expect(a[0]).not.toBe(b[0]);
  expect(t.classPartitions[a[0]]).toEqual([2, 2, 2, 2]);
  expect(t.classPartitions[b[0]]).toEqual([2, 2, 2, 2]);
  expect(t.rowNames[0]).not.toBe(t.rowNames[1]);
  expect(t.dimBu.slice(0, 2)).toEqual([6, 6]);
});

it('normalizes the Spin10 rank-one and cuspidal shifts independently of Green half-powers', () => {
  const t = api.iccTable(api.rootdatum('spin', 10), 2);
  const one = api.LaurentPolynomial.of(1),
    zero = api.LaurentPolynomial.of(0),
    q = api.q;
  expect(t.dimBu).toEqual([4, 0]);
  expect(t.columnNames).toEqual(['11', '2']);
  expect(t.centralCharacter).toEqual([{ order: 4, exponent: 1 }]);
  expect(canonicalMatrix(t.scalar)).toEqual(
    canonicalMatrix([
      [one, q.pow(3)],
      [zero, one],
    ]),
  );
  expect(canonicalMatrix(t.L)).toEqual(
    canonicalMatrix([
      [q.pow(9), zero],
      [zero, q.pow(17).sub(q.pow(15))],
    ]),
  );
  expect(canonicalMatrix(t.omega)).toEqual(
    canonicalMatrix([
      [q.pow(9), q.pow(12)],
      [q.pow(12), q.pow(17)],
    ]),
  );
  const cusp = api.iccTable(t.uc, 4);
  expect(cusp.dimBu).toEqual([1]);
  expect(cusp.L[0][0].equals(q.pow(13))).toBe(true);
  const even = api.iccTable(api.unipotentClasses(api.rootdatum('pso', 8), 2), 1);
  expect(even.dimBu).toEqual([0]);
  expect(even.scalar[0][0].equals(1)).toBe(true);
  expect(even.L[0][0].equals(q.pow(8))).toBe(true);
});

it('descends stable Spin central characters while retaining the full geometric C4 component', () => {
  for (const r of [5, 7]) {
    const group = api.rootdatum('spin', 2 * r);
    const uc = api.unipotentClasses(group);
    const regular = uc.classes.findIndex((c) => c.dimBu === 0);
    expect(uc.classes[regular].componentGroupInvariantFactors).toEqual([4]);
    let series = 1;
    if (r === 5) {
      series = 0;
    }
    const formal = api.iccTable(uc, series);
    const q3 = api.iccTable(uc, series, { fieldSize: 3 });
    const q5 = api.iccTable(uc, series, { fieldSize: 5 });
    expect(formal.seriesCount).toBe(6);
    expect(q3.seriesCount).toBe(2);
    expect(q5.seriesCount).toBe(6);
    expect(q3.scalar).toBe(q5.scalar);
    expect(q3.localSystems).toContainEqual([regular, 1 - series]);
    expect(q5.localSystems).toContainEqual([regular, 1 - series]);
    expect(q3.uc).toBe(uc);
    expect(q5.uc).toBe(uc);
    expect(uc.classes[regular].componentGroupOrder).toBe(4);
    expect(() => api.iccTable(uc, 2, { fieldSize: 3 })).toThrow(/series/);
    expect(() => api.iccTable(uc, 2).specialize(3)).toThrow(/stable/);
    expect(() => q3.specialize(5)).toThrow(/catalog|branch/);
    expect(() => q5.specialize(3)).toThrow(/catalog|branch/);
    const phases = new Set(
      Array.from({ length: q5.seriesCount - series }, (_, k) => {
        const i = k + series;
        const z = api.iccTable(uc, i, { fieldSize: 5 }).centralCharacter[0];
        return (4 * z.exponent) / z.order;
      }),
    );
    let expectedPhases = [1, 2, 3];
    if (r === 5) {
      expectedPhases = [0, 1, 2, 3];
    }
    expect([...phases].sort()).toEqual(expectedPhases);
    expect(uc.springerSeriesAt(5).length).toBe(q5.seriesCount);
    expect(uc.springerSeriesAt(3).length).toBe(q3.seriesCount);
    expect(uc.springerSeriesAt(5)[series].localSystems).toEqual(q5.localSystems);
  }
  const spin12 = api.rootdatum('spin', 12);
  expect(
    api.unipotentClasses(spin12).classes.find((c) => c.dimBu === 0)?.componentGroupInvariantFactors,
  ).toEqual([2, 2]);
  expect(api.iccTable(spin12, 0, { fieldSize: 3 }).seriesCount).toBe(
    api.iccTable(spin12, 0, { fieldSize: 5 }).seriesCount,
  );
}, 60000);

it('distinguishes half-spin central kernels and the SO, PSO and Spin central-torus quotients', () => {
  const half = api.rootdatum('halfspin', 8);
  const other = new api.RootDatum(
    [half.simpleroots[1], half.simpleroots[0], ...half.simpleroots.slice(2)],
    [half.simplecoroots[1], half.simplecoroots[0], ...half.simplecoroots.slice(2)],
  );
  const a = api.iccTable(half, 1),
    b = api.iccTable(other, 1);
  expect(a.centralCharacter).not.toEqual(b.centralCharacter);
  expect(a.localSystems).not.toEqual(b.localSystems);
  for (const [name, quotient, ambientRank] of [
    ['gspin', 'so', 5],
    ['gpin', 'pso', 6],
  ] as const) {
    const group = api.rootdatum(name, 8),
      t = api.iccTable(group);
    expect(t.group).toBe(group);
    expect(t.group.rank).toBe(ambientRank);
    expect(canonicalMatrix(t.scalar)).toEqual(
      canonicalMatrix(api.iccTable(api.rootdatum(quotient, 8)).scalar),
    );
  }
  const spin = api.rootdatum('spin', 10),
    group = spin.product(api.torus(1));
  const full = api.iccTable(group, 2, { fieldSize: 5 });
  expect(full.group).toBe(group);
  expect(canonicalMatrix(full.L)).toEqual(
    canonicalMatrix(api.iccTable(spin, 2, { fieldSize: 5 }).L),
  );
});

it('validates the characteristic branch on split and order-two D ICC', () => {
  const group = api.rootdatum('so', 8);
  expect(() => api.iccTable(group, 1, { fieldSize: 4 })).toThrow(/characteristic.two/);
  const even = api.iccTable(api.unipotentClasses(group, 2), 1, { fieldSize: 4 });
  expect(even.fieldBranch).toBe(4n);
  expect(() => even.specialize(3)).toThrow(/characteristic/);
  for (const family of ['so-', 'spin-'] as const) {
    const data = api.unipotentClasses(api.rootdatum(family, 10), 2);
    const twisted = api.iccTable(data, 1, { fieldSize: 4 });
    expect(twisted.columnNames).toEqual(['11', '2']);
    expect(twisted.fieldBranch).toBe(4n);
    expect(twisted.specialize(8).scalar).toEqual([
      [1n, 8n],
      [0n, 1n],
    ]);
    expect(() => twisted.specialize(3)).toThrow(/characteristic/);
    expect(() => api.iccTable(data, 0, { fieldSize: 3 })).toThrow(/characteristic/);
    expect(() => api.iccTable(data, 2)).toThrow(/series/);
  }
  expect(() => api.iccTable(group, 100)).toThrow(/series/);
  expect(() => api.iccTable(group, -1)).toThrow(/index/);
});

it('retains canonical coefficient assertions when repeated inventory cells use normalization caching', () => {
  const row = fixture.cases[0].series[0].scalar[0];
  const original = row[0];
  try {
    row[0] = [[0, '2/2', '0']];
    expect(() => verifyICCDInventory(fixture)).toThrow();
    row[0] = [
      [0, '1', '0'],
      [3, '0', '0'],
    ];
    expect(() => verifyICCDInventory(fixture)).toThrow();
  } finally {
    row[0] = original;
  }
});

it('distinguishes the SO8 very-even pair by signed-permutation pairing coefficients independently of +/- names', () => {
  const t = api.iccTable(api.rootdatum('so', 8));
  const pair = t.localSystems.flatMap(([c], i) =>
    t.classPartitions[c].join(',') === '4,4' ? [i] : [],
  );
  expect(pair).toHaveLength(2);
  const [a, b] = pair,
    q = api.q;
  const size = q.pow(6).mul(q.pow(4).sub(1).pow(2)).mul(q.pow(6).sub(1));
  // The determinant-twisted signed-permutation sum has different diagonal
  // and cross terms on the two constituents, despite their equal class sizes.
  const diagonal = q
    .pow(2)
    .add(q.pow(4).mul(2))
    .add(q.pow(6).mul(2))
    .add(q.pow(8).mul(2))
    .add(q.pow(10))
    .add(q.pow(12))
    .shift(8);
  const cross = q.pow(4).mul(2).add(q.pow(6).mul(3)).add(q.pow(8).mul(3)).add(q.pow(10)).shift(8);
  expect(t.L[a][a].equals(size)).toBe(true);
  expect(t.L[b][b].equals(size)).toBe(true);
  expect(t.omega[a][a].equals(diagonal)).toBe(true);
  expect(t.omega[b][b].equals(diagonal)).toBe(true);
  expect(t.omega[a][b].equals(cross)).toBe(true);
  expect(t.omega[b][a].equals(cross)).toBe(true);
  expect(diagonal.equals(cross)).toBe(false);
});
