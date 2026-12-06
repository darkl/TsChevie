import { describe, expect, it } from 'vitest';
import { greenTable, rootdatum, unipotentValues } from '../src/index.js';
import { integerPartitions } from '../src/unipotent/classical/characters/SymmetricCharacters.js';

describe('rank-generic type A tables', () => {
  it('enumerates partitions beyond the original validation range', () => {
    expect(integerPartitions(9)).toHaveLength(30);
    expect(integerPartitions(10)).toHaveLength(42);
    expect(integerPartitions(10)[0]).toEqual(Array<number>(10).fill(1));
    expect(integerPartitions(10).at(-1)).toEqual([10]);
  });
  it('computes the full degree-nine table with exact representation-theoretic invariants', () => {
    const G = rootdatum('pgl', 9),
      g = greenTable(G),
      u = unipotentValues(G);
    expect(g.scalar).toHaveLength(30);
    expect(u.scalar.every((row) => row.length === 30)).toBe(true);
    const numeric = u.specialize(2);
    expect(numeric.scalar[0]).toEqual([2n ** 36n, ...Array<bigint>(29).fill(0n)]);
    expect(numeric.scalar.at(-1)).toEqual(Array<bigint>(30).fill(1n));
    expect(numeric.cardClass.reduce((sum, size) => sum + size, 0n)).toBe(2n ** 72n);
    let flags = 1n;
    for (let i = 1; i <= 9; i++) {
      flags *= 2n ** BigInt(i) - 1n;
    }
    expect(g.specialize(2).scalar[0][0]).toBe(flags);
  });
});
