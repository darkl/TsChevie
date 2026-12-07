import type { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeSchurElements, HeckeSchurProvider } from './HeckeCharacterTypes.js';

/**
 * Share row results between single-element and full-vector access. The public
 * facade checks indices; constructing this cache performs no Schur arithmetic.
 */
export function cachedSchurElements(
  rowCount: number,
  compute: (row: number) => Polynomial,
): HeckeSchurProvider {
  const rows = new Map<number, Polynomial>();
  let vector: HeckeSchurElements | undefined;

  const schurElement = (row: number): Polynomial => {
    const previous = rows.get(row);
    if (previous !== undefined) {
      return previous;
    }

    const result = compute(row);
    rows.set(row, result);
    return result;
  };

  return Object.freeze({
    schurElement,
    schurElements(): HeckeSchurElements {
      if (vector === undefined) {
        vector = Object.freeze(Array.from({ length: rowCount }, (_, row) => schurElement(row)));
      }

      return vector;
    },
  });
}
