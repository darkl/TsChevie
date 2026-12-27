import { expect, it } from 'vitest';
import { reeF4Boundary, type CyclotomicNumber } from '../src/index.js';
import { boundaryDigest, fixedOracle, titsOracle } from './fixtures/ReeF4AtTwo.ts';

// Section 4 of the Ree paper. Convert provider columns to the indicated
// full-group positions, leaving row order in native ordinary slots.
const columns = [
  1, 2, 3, 6, 21, 5, 7, 20, 22, 10, 11, 12, 23, 26, 27, 17, 16, 18, 19, 4, 9, 14, 24, 25, 8, 13, 28,
  29, 15,
];
const rows = [
  1, 29, 14, 8, 20, 10, 9, 13, 6, 28, 2, 4, 27, 7, 5, 17, 19, 11, 23, 21, 3, 12, 22, 26, 15, 16, 18,
  25, 24,
];
const fusion = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 14, 14, 15, 15, 16, 17, 16, 17];

it('recovers each CTblLib 1.3.11 entry of the full fixed group, including nontrivial torus phases', () => {
  const { full } = reeF4Boundary();
  expect(full.order).toBe(35942400n);
  expect(full.classes).toHaveLength(29);
  expect(full.characters).toHaveLength(29);
  expect(full.classes.reduce((s, c) => s + c.classSize, 0n)).toBe(full.order);
  expect(full.characters.reduce((s, r) => s + r.degree ** 2n, 0n)).toBe(full.order);
  const table: CyclotomicNumber[][] = [];
  for (const [i, r] of full.characters.entries()) {
    const values: CyclotomicNumber[] = [];
    for (const [j, c] of full.classes.entries()) {
      values[columns[j] - 1] = r.value(c);
    }
    table[rows[i] - 1] = values;
  }
  expect(full.classes.map((c) => c.centralizerOrder)).toEqual(
    columns.map((j) => fixedOracle.centralizers[j - 1]),
  );
  expect(boundaryDigest(table, 'full')).toEqual(fixedOracle.hashes);
});

it('uses both split lifts and the five ordered Clifford differences in the Tits group', () => {
  const { full, tits } = reeF4Boundary();
  expect(tits.order).toBe(17971200n);
  expect(tits.classes).toHaveLength(22);
  expect(tits.characters).toHaveLength(22);
  expect(tits.classes.reduce((s, c) => s + c.classSize, 0n)).toBe(tits.order);
  expect(tits.characters.reduce((s, r) => s + r.degree ** 2n, 0n)).toBe(tits.order);

  // Full table first, Tits table second. For fixed rows the positive
  // difference is indexed first, including the order-13 Gauss pair.
  const restriction = [
    [1],
    [1],
    [2, 3],
    [4],
    [4],
    [5],
    [5],
    [6],
    [6],
    [7],
    [7],
    [8],
    [8],
    [9],
    [9],
    [10],
    [10],
    [11],
    [11],
    [12, 13],
    [14],
    [14],
    [15],
    [15],
    [16, 17],
    [18, 19],
    [20],
    [20],
    [22, 21],
  ];
  const points = tits.classes.map((c) => {
    const j = columns[full.classes.indexOf(c.full)];
    if (c.lift === -1) {
      return fusion.lastIndexOf(j);
    }
    return fusion.indexOf(j);
  });
  expect(new Set(points).size).toBe(22);
  expect(tits.classes.map((c) => c.centralizerOrder)).toEqual(
    points.map((j) => titsOracle.centralizers[j]),
  );
  const table: CyclotomicNumber[][] = [];
  for (const r of tits.characters) {
    const possible = r.parents.map((p) => restriction[rows[full.characters.indexOf(p)] - 1]);
    expect(possible.at(-1)).toEqual(possible[0]);
    const i = possible[0][Number(r.constituent === -1)] - 1;
    const values: CyclotomicNumber[] = [];
    for (const [k, c] of tits.classes.entries()) {
      values[points[k]] = r.value(c);
    }
    table[i] = values;
  }
  expect(boundaryDigest(table, 'tits')).toEqual(titsOracle.hashes);
});
