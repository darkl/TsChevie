import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  partitionCentralizer,
  symmetricCharacter,
} from '../src/unipotent/classical/characters/SymmetricCharacters.js';

// Compute H directly on even cycles, independently of the LR factor.
it('inverts the signed triangular matrix in dominance order, including alternate repeated parts', () => {
  for (const level of [1, 2, 3, 4, 5, 6]) {
    const { labels, matrix, inverse } = api.halfSpinForkCharacter(9, {
      partition: [level],
      dualLift: 1,
    }).branching;
    const size = labels.length;
    if (level === 3) {
      expect(labels).toEqual([[3], [2, 1], [1, 1, 1]]);
      expect(matrix).toEqual([
        [-1n, 0n, 0n],
        [-1n, -1n, 0n],
        [0n, -1n, -1n],
      ]);
    }
    const rows = labels.map((mu) =>
      labels.map((sigma) =>
        symmetricCharacter(
          mu.map((n) => 2 * n),
          sigma.map((n) => 2 * n),
        ),
      ),
    );
    for (let i = 0; i < size; i++) {
      expect(matrix[i][i]).toBe(-1n);
      for (let j = 0; j < size; j++) {
        const h = labels.reduce(
          (s, sigma, k) =>
            s.add(new api.Rational(rows[i][k] * rows[j][k], partitionCentralizer(sigma))),
          new api.Rational(0),
        );
        expect(matrix[i].reduce((s, v, k) => s + v * matrix[j][k], 0n)).toBe(h.toBigInt());
        expect(inverse[i].reduce((s, v, k) => s + v * matrix[k][j], 0n)).toBe(
          BigInt(Number(i === j)),
        );
      }
    }
  }
}, 30000);

it('orthogonalizes the positive refinements in the nonlifting half norm for either quotient', () => {
  for (const q of [3, 5, 9]) {
    for (const quotient of [0, 1] as const) {
      const row = api.halfSpinForkCharacter(q, { partition: [3], quotient, dualLift: 1 });
      const rows = row.branching.labels.map(
        (partition) => api.halfSpinForkCharacter(q, { partition, quotient, dualLift: 1 }).weights,
      );
      for (const [i, first] of rows.entries()) {
        for (const [j, second] of rows.entries()) {
          let gram = new api.Rational(0);
          for (const a of first) {
            const b = second.find((b) => a.cycles.join() === b.cycles.join());
            if (b !== undefined) {
              const norm = 2n ** BigInt(a.cycles.length) * partitionCentralizer(a.cycles);
              gram = gram.add(a.coefficient.mul(b.coefficient).mul(norm));
            }
          }
          expect(gram.toBigInt()).toBe(BigInt(Number(i === j)));
        }
      }
    }
  }
});

it('shares the signed inverse across rows without bypassing the per-call budget', () => {
  const first = api.halfSpinForkCharacter(9, { partition: [2, 1], dualLift: 1 });
  const second = api.halfSpinForkCharacter(5, { partition: [3], quotient: 1, dualLift: -1 });
  expect(first.branching).toBe(second.branching);
  expect(
    () => api.halfSpinForkCharacter(9, { partition: [3], dualLift: 1, maximumTerms: 8 }).branching,
  ).toThrow(/branching matrix/);
});
