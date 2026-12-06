import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as classAPI from '../src/unipotent/green/UnipotentClasses.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyProductCase, verifyProductInventory } from './fixtures/verify-products.ts';

const fixture = readFixture(
  'products.json',
  new URL('./fixtures/oracles/products.json', import.meta.url),
);

it('pins complete symbolic product oracles and explicit component-basis transport', () => {
  verifyProductInventory(fixture);
});

for (const entry of fixture.cases) {
  it(`exact product ${entry.factors.map((f) => f.family + f.parameters).join(' x ')} p=${entry.characteristic}: classes, characters, Green, values and ICC`, () => {
    verifyProductCase(api, entry);
  });
}

it('has the four stated ordinary SL2 x SL2 identity Green polynomials', () => {
  const G = api.rootdatum('sl', 2).product(api.rootdatum('sl', 2));
  const t = api.greenTable(G, { exact: true, fieldSize: 3 });
  expect(t.scalar.slice(0, 4).map((r) => r[0].toRationalPolynomial().toString())).toEqual([
    'q^2 + 2q + 1',
    '-q^2 + 1',
    '-q^2 + 1',
    'q^2 - 2q + 1',
  ]);
});

it('certifies paired integral factors after a unimodular basis change', () => {
  const G = api.rootdatum('sl', 2).product(api.rootdatum('pgl', 2));
  const changed = new api.RootDatum(
    [
      [2, 2],
      [0, 1],
    ],
    [
      [1, 0],
      [-2, 2],
    ],
  );
  const a = api.greenTable(G, { exact: true });
  const b = api.greenTable(changed, { exact: true });
  expect(b.scalar.map((r) => r.map((p) => p.toCanonical(24)))).toEqual(
    a.scalar.map((r) => r.map((p) => p.toCanonical(24))),
  );
  expect(b.uc.group).toBe(changed);
});

it('rejects coupled central quotients and factor-permuting Frobenius in every API', () => {
  // Three A1 factors with the parity constraint a+b+c=0 mod 2 remain coupled.
  const coupled = new api.RootDatum(
    [
      [2, 0, -1],
      [0, 2, -1],
      [0, 0, 1],
    ],
    [
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 2],
    ],
  );
  const G = api.rootdatum('sl', 2).product(api.rootdatum('sl', 2)).product(api.rootdatum('sl', 2));
  const permuted = api.spets(G, [1, 2, 0]);
  for (const input of [coupled, permuted]) {
    for (const make of [
      api.unipotentClasses,
      api.unipotentCharacters,
      api.greenTable,
      api.unipotentValues,
      api.iccTable,
    ]) {
      expect(() => make(input)).toThrow(/integral lattice factors|factor-preserving Frobenius/);
    }
  }
});

it('retains explicit exceptional Frobenius factors and exact Ree tensor coefficients', () => {
  const ree = api.rootdatum('2F4');
  const sl = api.rootdatum('sl', 2);
  const input = api.directProduct(ree, sl);
  const uc = api.unipotentClasses(input);
  expect(uc.group).toBe(input.W);
  expect(uc.productFrobenius).toBe(input);
  const actual = api.unipotentValues(uc, { exact: true, fieldSize: 8 });
  const a = api.unipotentValues(ree, { exact: true, fieldSize: 8 });
  const b = api.unipotentValues(api.unipotentClasses(sl, 2), { exact: true, fieldSize: 8 });
  expect(actual.scalar).toHaveLength(42);
  for (const [i, row] of actual.factorRows!.entries()) {
    for (const [j, [c]] of actual.classes.entries()) {
      const [x, y] = uc.classes[c].factorClassIndices!;
      const component = actual.classes[j][1];
      const ca = a.classes.findIndex((pair) => pair[0] === x && pair[1] === component);
      const cb = b.classes.findIndex((pair) => pair[0] === y);
      expect(actual.scalar[i][j].toCanonical(24)).toEqual(
        a.scalar[row[0]][ca].mul(b.scalar[row[1]][cb]).toCanonical(24),
      );
    }
  }
  const chars = api.unipotentCharacters(input);
  expect(chars.characters).toHaveLength(42);
  expect(chars.characters[20].degree.evaluate(2).toBigInt()).toBe(2n);
  expect(() => actual.specialize(4)).toThrow(RangeError);
  const F = input.pullback(8);
  expect(F[4][4]).toBe(8n);
  expect(F[0][4]).toBe(0n);
  const icc = api.iccTable(uc, 2, { exact: true, fieldSize: 8 });
  expect(icc.scalar).toHaveLength(6);
});

it('keeps geometric character indices distinct from field-descended rational representatives', () => {
  const input = api.directProduct(api.rootdatum('sl', 4), api.rootdatum('sl', 2));
  const uc = api.unipotentClasses(input, 3);
  const regular = uc.classes.findIndex((c) => c.dimBu === 0);
  const regularClass = uc.classes[regular];
  expect(regularClass.componentGroupOrder).toBe(8);
  expect(uc.rationalClassesAt(3).filter((p) => p[0] === regular)).toEqual([
    [regular, 0],
    [regular, 1],
    [regular, 2],
    [regular, 3],
  ]);
  const stable = uc
    .springerSeriesAt(3)
    .flatMap((s) => s.localSystems)
    .filter((p) => p[0] === regular)
    .map((p) => p[1])
    .sort((a, b) => a - b);
  expect(stable).toEqual([0, 1, 4, 5]);
  const table = api.greenTable(uc, { exact: true, fieldSize: 3 });
  expect(table.classes).toEqual(uc.rationalClassesAt(3));
  expect(() => table.specialize(9)).toThrow(/branch/);
  expect(() => table.specialize(27)).not.toThrow();
  expect(() => table.specialize(81)).toThrow(/branch/);
});

it('keeps class and standalone-character construction independent of Green factorization', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Factorization blocked');
  });

  try {
    const G = api.rootdatum('sp', 4).product(api.rootdatum('sl', 3));
    const uc = api.unipotentClasses(G, 7);
    expect(uc.classes).toHaveLength(12);
    expect(uc.springerSeriesAt(7)).toHaveLength(6);
    expect(uc.rationalClassNamesAt(7)).toHaveLength(35);
    expect(uc.closureCovers).toHaveLength(12);
    const classes = vi.spyOn(classAPI, 'unipotentClasses').mockImplementation(() => {
      throw new Error('Class construction blocked');
    });

    try {
      expect(api.unipotentCharacters(G).characters).toHaveLength(18);
    } finally {
      classes.mockRestore();
    }
    expect(solve).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('constructs product ICC from cached factors while Green row transforms are blocked', () => {
  const G = api.rootdatum('sp', 4).product(api.rootdatum('sl', 2));
  const uc = api.unipotentClasses(G, 3);
  const before = api.iccTable(uc, 2, { exact: true, fieldSize: 3 });
  const additional = api.iccTable(uc, 3, { exact: true, fieldSize: 3 });
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green row transform blocked');
  });

  try {
    expect(api.iccTable(uc, 2, { exact: true, fieldSize: 3 })).toBe(before);
    expect(api.iccTable(uc, 3, { exact: true, fieldSize: 3 })).toBe(additional);
    expect(additional.relativeRank).toBe(1);
    expect(solve).not.toHaveBeenCalled();
  } finally {
    transform.mockRestore();
    solve.mockRestore();
  }
});

it('indexes product Springer correspondence in the complete almost-character catalog', () => {
  const f4 = api.rootdatum('F4');
  const sp = api.rootdatum('sp', 4);
  const uc = api.unipotentClasses(api.directProduct(f4, sp), 5);
  const ss = uc.springerSeries;
  const cusp = ss.find((s) => s.factorSeriesIndices![0] === 1 && s.factorSeriesIndices![1] === 0)!;
  // Sp4 has two almost series, although its odd-characteristic generalized
  // Springer catalog reaches only index zero. F4's last almost series is 8.
  expect(cusp.harishChandraSeries).toBe(16);
  const catalog = api.unipotentCharacters(api.directProduct(f4, sp));
  expect(catalog.almostHarishChandraSeries[16].relativeRank).toBe(cusp.relativeRank);
});

it('retains singleton and nested explicit product inputs across rational and exact APIs', () => {
  const sl = api.rootdatum('sl', 2);
  const single = api.directProduct(sl);
  expect(api.iccTable(single).scalar).toEqual(api.iccTable(sl).scalar);
  const nested = api.directProduct(single, api.directProduct(sl, api.rootdatum('gl', 2)));
  expect(nested.factors).toHaveLength(3);
  const datum = nested.W;
  const a = api.greenTable(nested, { exact: true, fieldSize: 3 });
  const b = api.greenTable(datum, { exact: true, fieldSize: 3 });
  expect(a.scalar.map((r) => r.map((p) => p.toCanonical(24)))).toEqual(
    b.scalar.map((r) => r.map((p) => p.toCanonical(24))),
  );
  expect(a.factorRows).toEqual(b.factorRows);
  expect(() => api.directProduct()).toThrow(/at least one/);
  expect(() => nested.pullback(0)).toThrow(/positive/);
});

it('composes G2 value-only factors without inventing missing class metadata', () => {
  const ree = api.rootdatum('2F4');
  const g2 = api.rootdatum('G2');
  expect(api.unipotentClasses(api.directProduct(ree, g2)).classes).toHaveLength(50);
  const G = api.directProduct(g2, api.rootdatum('gl', 2));
  const uc = api.unipotentClasses(G, 3);
  const table = api.greenTable(uc, { exact: true });
  expect(table.rowSeries).toEqual([...Array<number>(12).fill(0), 1, 1, 2, 2, 3, 3]);
  const legacy = api.cyclotomicGreenTable(uc);
  expect(
    legacy.scalar.map((row) => row.map((p) => api.CyclotomicHalfPolynomial.of(p).toCanonical(24))),
  ).toEqual(table.scalar.map((row) => row.map((p) => p.toCanonical(24))));
  expect(() => uc.springerSeries).toThrow(/closure metadata/);
});

it('retains existing characteristic-two order-two D product value tables', () => {
  const twisted = api.rootdatum('so-', 8);
  const split = api.rootdatum('sl', 2);
  const uc = api.unipotentClasses(api.directProduct(twisted, split), 2);
  const factors = [api.unipotentClasses(twisted, 2), api.unipotentClasses(split, 2)];

  for (const make of [api.greenTable, api.unipotentValues]) {
    const table = make(uc, { exact: true, fieldSize: 4 });
    const factorTables = factors.map((factor) => make(factor, { exact: true, fieldSize: 4 }));
    const rows = table.factorRows;

    if (rows === undefined) {
      throw new Error('Product tables must retain their factor row indices');
    }

    expect(table.classes[0]).toEqual([0, 0]);

    for (const [i, row] of rows.entries()) {
      const expected = factorTables[0].scalar[row[0]][0].mul(factorTables[1].scalar[row[1]][0]);
      expect(table.scalar[i][0].toCanonical(24)).toEqual(expected.toCanonical(24));
    }
  }
});
