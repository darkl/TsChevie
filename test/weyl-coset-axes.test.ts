import { expect, it } from 'vitest';
import { indexedPreferredD } from '../src/hecke/weyl/cosets/PreferredAxis.js';
import { indexedOddSignedClasses } from '../src/hecke/characters/ClassicalAxes.js';
import {
  bipartitions,
  comparePartitions,
  symbolFromBipartition,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { locateSigned } from '../src/hecke/weyl/Indexing.js';

it.each([2, 3, 4, 5, 6, 7, 8])('unranks the exact native preferred and odd-cycle D%i axes', (n) => {
  const pairs = bipartitions(n);
  const expected = pairs.filter((pair) => comparePartitions(...symbolFromBipartition(pair, 0)) > 0);
  const rows = indexedPreferredD(n),
    classes = indexedOddSignedClasses(n);
  expect(rows.size).toBe(BigInt(expected.length));
  for (const [i, pair] of expected.entries()) {
    expect(rows.at(BigInt(i))).toEqual(pair);
  }
  const odd = pairs.filter((pair) => pair[1].length % 2 === 1);
  expect(classes.size).toBe(rows.size);
  for (const [i, pair] of odd.entries()) {
    expect(classes.at(BigInt(i))).toEqual(pair);
  }
  for (const i of [0n, rows.size / 2n, rows.size - 1n]) {
    expect(locateSigned(rows, rows.at(i))).toBe(i);
    expect(locateSigned(classes, classes.at(i))).toBe(i);
  }
  expect(() => rows.at(-1n)).toThrow(RangeError);
  expect(() => classes.at(classes.size)).toThrow(RangeError);
});

it('selects a high-rank native endpoint without enumerating bipartitions', () => {
  const rows = indexedPreferredD(24),
    classes = indexedOddSignedClasses(24);
  expect(rows.size).toBe(classes.size);
  expect(rows.at(rows.size - 1n)).toEqual([[24], []]);
  expect(classes.at(classes.size - 1n)).toEqual([[], [24]]);
  const pair = rows.at(rows.size / 2n);
  expect(comparePartitions(...symbolFromBipartition(pair, 0))).toBeGreaterThan(0);
  expect(pair.flat().reduce((sum, n) => sum + n, 0)).toBe(24);
});
