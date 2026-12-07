import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as typeA from '../src/hecke/characters/TypeASchurElements.js';
import * as typeB from '../src/hecke/characters/TypeBSchurElements.js';

it.each(['A', 'B'] as const)(
  'shares selected %s Schur rows with the frozen vector, including exact zeros',
  (family: 'A' | 'B') => {
    const traces = vi.spyOn(api.HeckeCharacterTable.prototype, 'values', 'get');
    const computeA = vi.spyOn(typeA, 'typeASchurElement');
    const computeB = vi.spyOn(typeB, 'typeBSchurElement');

    try {
      let algebra: api.HeckeAlgebra;
      if (family === 'A') {
        algebra = new api.HeckeAlgebra(new api.Coxeter('A', 2), -1);
      } else {
        algebra = new api.HeckeAlgebra(new api.Coxeter('B', 2), [
          [api.MultivariateLaurentPolynomial.variable('Q'), -1],
          [-1, -1],
        ]);
      }

      const table = api.heckeCharacterTable(algebra);
      expect(computeA).not.toHaveBeenCalled();
      expect(computeB).not.toHaveBeenCalled();

      const zero = table.schurElement(0);
      expect(zero.isZero).toBe(true);
      expect(table.schurElement(0)).toBe(zero);
      expect(computeA.mock.calls.length + computeB.mock.calls.length).toBe(1);

      const vector = table.schurElements;
      expect(vector[0]).toBe(zero);
      expect(table.schurElements).toBe(vector);
      expect(Object.isFrozen(vector)).toBe(true);

      for (const [row, value] of vector.entries()) {
        expect(table.schurElement(row)).toBe(value);
      }

      expect(computeA.mock.calls.length + computeB.mock.calls.length).toBe(vector.length);
      expect(traces).not.toHaveBeenCalled();
    } finally {
      computeA.mockRestore();
      computeB.mockRestore();
      traces.mockRestore();
    }
  },
);
