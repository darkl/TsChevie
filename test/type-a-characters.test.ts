import { describe, expect, it } from 'vitest';
import {
  integerPartitions,
  symmetricCharacterData,
} from '../src/unipotent/classical/characters/SymmetricCharacters.js';

describe('symmetric-group character data required by type A Green functions', () => {
  it('matches the S3 character table in CHEVIE partition order', () => {
    const data = symmetricCharacterData(3);
    expect(data.partitions).toEqual([[1, 1, 1], [2, 1], [3]]);
    expect(data.characters).toEqual([
      [1n, -1n, 1n],
      [2n, 0n, -1n],
      [1n, 1n, 1n],
    ]);
    expect(data.classSizes).toEqual([1n, 3n, 2n]);
  });
  it.each([2, 3, 4, 5, 6, 7, 8, 9])(
    'satisfies row orthogonality and hook dimensions for S%d',
    (n) => {
      const { characters, partitions, classSizes, order } = symmetricCharacterData(n);
      for (let i = 0; i < characters.length; i++) {
        let hooks = 1n;
        for (let r = 0; r < partitions[i].length; r++) {
          for (let c = 0; c < partitions[i][r]; c++) {
            const below = partitions[i].slice(r + 1).filter((length) => length > c).length;
            hooks *= BigInt(partitions[i][r] - c + below);
          }
        }
        expect(characters[i][0]).toBe(order / hooks);
        for (let j = 0; j < characters.length; j++) {
          expect(
            characters[i].reduce((sum, x, k) => sum + x * characters[j][k] * classSizes[k], 0n),
          ).toBe(i === j ? order : 0n);
        }
      }
    },
  );
  it('retains the empty partition and rejects invalid dimensions', () => {
    expect(integerPartitions(0)).toEqual([[]]);
    expect(() => integerPartitions(-1)).toThrow();
    expect(() => integerPartitions(0.5)).toThrow();
  });
});
