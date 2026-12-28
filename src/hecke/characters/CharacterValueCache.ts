import type { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeCharacterProvider, HeckeCharacterValues } from './HeckeCharacterTypes.js';

/** A connected table evaluated in its own row and column order. */
export type HeckeTraceEntry = (row: number, column: number) => Polynomial;

/**
 * Share computed entries between individual requests and the dense table.
 * Only initialize the factor's recursion or root choices on a trace request.
 * A failed splitting check leaves entries over the base ring accessible.
 */
export function cachedCharacterValues(
  size: number,
  prepare: () => HeckeTraceEntry,
  beforeMatrix?: () => void,
): Required<Pick<HeckeCharacterProvider, 'value' | 'values'>> {
  const entries: Polynomial[][] = [];
  let evaluate: HeckeTraceEntry | undefined;
  let matrix: HeckeCharacterValues | undefined;

  function value(i: number, j: number): Polynomial {
    evaluate ??= prepare();
    const row = (entries[i] ??= []);
    return (row[j] ??= evaluate(i, j));
  }

  function values(): HeckeCharacterValues {
    if (matrix === undefined) {
      beforeMatrix?.();
      for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
          value(i, j);
        }
        Object.freeze(entries[i]);
      }
      matrix = Object.freeze(entries);
    }
    return matrix;
  }

  return { value, values };
}
