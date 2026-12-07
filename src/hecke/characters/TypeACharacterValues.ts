import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { brokenStrips, brokenStripWeights } from './BrokenStrips.js';
import type { HeckeCharacterValues } from './HeckeCharacterTypes.js';

/**
 * Homogeneous q-Murnaghan--Nakayama traces in the ordered roots (a,b).
 * Partitions index both irreducible rows and positive-cycle columns. Removing
 * a positive cycle uses polynomial broken-strip weights, so substitution also
 * handles zero and repeated roots without dividing by either parameter.
 */
export function typeACharacterValues(
  partitions: readonly (readonly number[])[],
  a: Polynomial,
  b: Polynomial,
): HeckeCharacterValues {
  const cache = new Map<string, Polynomial>();
  const weight = brokenStripWeights(a, b);

  const entry = (outer: readonly number[], cycles: readonly number[]): Polynomial => {
    if (cycles.length === 0) {
      if (outer.length === 0) {
        return Polynomial.of(1);
      }
      return Polynomial.of(0);
    }

    const key = `${outer.join(',')}|${cycles.join(',')}`;
    const previous = cache.get(key);
    if (previous !== undefined) {
      return previous;
    }

    let result = Polynomial.of(0);
    for (const strip of brokenStrips(outer, cycles[0])) {
      const factor = weight(strip);
      if (!factor.isZero) {
        result = result.add(factor.mul(entry(strip.inner, cycles.slice(1))));
      }
    }

    cache.set(key, result);
    return result;
  };

  return Object.freeze(
    partitions.map((row) => Object.freeze(partitions.map((column) => entry(row, column)))),
  );
}
