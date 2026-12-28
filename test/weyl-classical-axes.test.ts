import { expect, it } from 'vitest';
import {
  indexedBipartitions,
  indexedEvenSigned,
  indexedEvenSignedClasses,
  indexedEvenSignedAxes,
  indexedPartitions,
} from '../src/hecke/characters/ClassicalAxes.js';
import {
  evenSignedParameters,
  bipartitions,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { integerPartitions } from '../src/unipotent/classical/characters/SymmetricCharacters.js';
import { locatePartition, locateSigned } from '../src/hecke/weyl/Indexing.js';

it('unranks and locates every native classical row and split D class in small ranks', () => {
  for (let n = 4; n <= 11; n++) {
    const A = indexedPartitions(n),
      B = indexedBipartitions(n),
      axes = indexedEvenSignedAxes(n),
      D = axes.characters,
      C = axes.classes;
    const data = evenSignedParameters(n),
      pairs = bipartitions(n),
      partitions = integerPartitions(n);
    expect(C.size).toBe(BigInt(data.classes.length));
    for (const [i, p] of partitions.entries()) {
      expect(A.at(BigInt(i))).toEqual(p);
      expect(locatePartition(A, p)).toBe(BigInt(i));
    }
    for (const [i, p] of pairs.entries()) {
      expect(B.at(BigInt(i))).toEqual(p);
      expect(locateSigned(B, p)).toBe(BigInt(i));
    }
    for (const [i, p] of data.classes.entries()) {
      expect(C.at(BigInt(i))).toEqual(p);
      expect(locateSigned(C, p.partitions, p.degeneracy)).toBe(BigInt(i));
    }
    for (const [i, p] of data.characters.entries()) {
      expect(D.at(BigInt(i))).toEqual(p);
      expect(locateSigned(D, p.partitions, p.degeneracy)).toBe(BigInt(i));
    }
  }
});
it('supports exact class axes beyond safe numeric indices without enumerating labels', () => {
  const C = indexedEvenSignedClasses(400),
    i = C.size - 1n;
  expect(C.size > BigInt(Number.MAX_SAFE_INTEGER)).toBe(true);
  const p = C.at(i);
  expect(locateSigned(C, p.partitions, p.degeneracy)).toBe(i);
  expect(() => C.at(C.size)).toThrow(RangeError);
});

it('keeps shared D counting data independent of interleaved exact row and class lookups', () => {
  const joined = indexedEvenSignedAxes(80);
  for (const [axis, separate] of [
    [joined.characters, indexedEvenSigned(80)],
    [joined.classes, indexedEvenSignedClasses(80)],
  ] as const) {
    for (const i of [0n, axis.size / 3n, axis.size / 2n, axis.size - 1n]) {
      expect(axis.at(i)).toEqual(separate.at(i));
    }
  }
  expect(joined.characters.size).toBe(joined.classes.size);
});
