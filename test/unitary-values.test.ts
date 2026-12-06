import {requiredFixture} from './fixtures/FixtureIO.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  canonicalUnitaryPolynomial,
  verifyUnitaryCase,
  verifyUnitaryInventory,
} from './fixtures/verify-unitary-values.ts';
const fixture = readFixture('unitary-values.json', new URL('./fixtures/oracles/unitary-values.json', import.meta.url));
it('pins full unitary tables, defining characteristics and isogeny branches', () =>
  verifyUnitaryInventory(fixture));
for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(
      `${entry.family}${entry.dimension} quotient=${entry.quotient} q-branch=${entry.fieldBranch} ${kind}: full exact coefficients and labels`,
      () => verifyUnitaryCase(api, entry, kind),
      120000,
    );
  }
}
it('records all four SU6 rational-class branches and their fusion to U6', () => {
  for (const [q, count] of [
    [2, 15],
    [3, 14],
    [4, 11],
    [5, 20],
  ] as const) {
    const su = requiredFixture(fixture.cases.find(
      (e) => e.family === 'su' && e.dimension === 6 && e.fieldBranch === q,
    ));
    const u = requiredFixture(fixture.cases.find(
      (e) => e.family === 'u' && e.dimension === 6 && e.fieldBranch === q,
    ));
    expect(su.columnNames).toHaveLength(count);
    expect(u.columnNames).toHaveLength(11);
    expect(su.unipotent).toEqual(u.unipotent.map((row) => su.rationalClasses.map(([c]) => row[c])));
    for (let c = 0; c < 11; c++) {
      expect(
        canonicalUnitaryPolynomial(
          api,
          su.classSizes.filter((_, i) => su.rationalClasses[i][0] === c).flat(),
          su,
        ),
      ).toEqual(u.classSizes[c]);
    }
  }
});
it('distinguishes order-two and order-six generalized Green half-powers', () => {
  const entry = requiredFixture(fixture.cases.find(
    (e) => e.family === 'su' && e.dimension === 6 && e.fieldBranch === 5,
  ));
  let offset = 0;
  for (const series of entry.springerSeries) {
    const rows = entry.localGreen.slice(offset, offset + series.rowPartitions.length);
    if (series.order === 2) {
      expect(rows.flat(2).some(([e]) => e === 3)).toBe(true);
    }
    if (series.order === 6) {
      expect(rows.flat(2).every(([e]) => e === 5)).toBe(true);
    }
    offset += series.rowPartitions.length;
  }
  expect(entry.unipotent.flat(2).every(([e]) => e % 2 === 0)).toBe(true);
});
it('canonicalizes rational signs and duplicate Laurent terms independently of order', () => {
  const entry = fixture.cases[0];
  expect(
    canonicalUnitaryPolynomial(
      api,
      [
        [2, ['-2/-4']],
        [0, ['0']],
        [2, ['1/2']],
      ],
      entry,
    ),
  ).toEqual([[2, ['1']]]);
});

it('uses the same exact basis for equivalent cyclotomic fields and negative Laurent powers', () => {
  const entry = requiredFixture(fixture.cases.find(
    (e) => e.family === 'su' && e.dimension === 6 && e.fieldBranch === 5,
  ));
  const polynomial = new api.CyclotomicHalfPolynomial(
    [new api.CyclotomicNumber(3, [0, 0, 1]), 0, api.CyclotomicNumber.rootOfUnity(6)],
    -0.5,
  );
  const reordered = [
    [1, ['0', '-2/-4']],
    [-1, ['0', '-2/2']],
    [1, ['0', '1/2']],
    [0, ['0', '0/7']],
  ] as const;

  expect(canonicalUnitaryPolynomial(api, polynomial, entry)).toEqual(
    canonicalUnitaryPolynomial(api, reordered, entry),
  );
  expect(canonicalUnitaryPolynomial(api, polynomial, entry)).toEqual([
    [-1, ['0', '-1']],
    [1, ['0', '1']],
  ]);
});

it('keeps unitary branches symbolic and checks specialization compatibility', () => {
  const group = api.rootdatum('su', 6);
  const table = api.greenTable(group, { exact: true, fieldSize: 2 });
  expect(table.fieldBranch).toBe(2n);
  expect(table.specialize(8).columnNames).toHaveLength(15);
  expect(() => table.specialize(5)).toThrow(/branch/);
  expect(() =>
    api.greenTable(api.unipotentClasses(group, 2), { exact: true, fieldSize: 3 }),
  ).toThrow(/characteristic/);
  expect(() => api.greenTable(group, { fieldSize: 5 })).toThrow(/exact/);
  expect(api.greenTable(api.rootdatum('u', 3)).scalar[0][0]).toBeInstanceOf(api.LaurentPolynomial);
  expect(() => api.greenTable(api.rootdatum('su', 3), { squareRoots: true, fieldSize: 2 })).toThrow(
    /exact/,
  );
  const values = api.unipotentValues(api.rootdatum('u', 10), { fieldSize: 3 });
  expect(values.rowPartitions[values.rowNames.indexOf('^2A9')]).toEqual([4, 3, 2, 1]);
  expect(values.specialize(3).cardClass.reduce((a, b) => a + b, 0n)).toBe(3n ** 90n);
});

it('selects the defining characteristic for numeric unitary class records', () => {
  for (const q of [2, 3]) {
    const entry = requiredFixture(fixture.cases.find(
      (e) => e.family === 'su' && e.dimension === 6 && e.fieldBranch === q,
    ));
    const group = api.rootdatum('su', 6);
    for (const table of [
      api.greenTable(group, q, { exact: true }),
      api.unipotentValues(group, q),
    ]) {
      expect(table.uc.characteristic).toBe(entry.characteristic);
      // At these fields the prime-to-p geometric component is fully F-fixed.
      expect(table.uc.classes.map((c) => c.componentGroupOrder)).toEqual(
        entry.geometricClasses.map((c) => c.effectiveComponentOrder),
      );
    }
  }
});
