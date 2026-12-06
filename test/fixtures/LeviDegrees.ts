import type {
  HarishChandraCharacter,
  HarishChandraMatrix,
  ValuePolynomial,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

/**
 * Recompose every induced degree from the complete target-character catalog.
 * Convert each immutable target degree once. A zero multiplicity contributes
 * exactly zero, so sparse rows avoid rebuilding and scaling that polynomial.
 * Matrix coefficient comparisons remain separate and still check zero entries.
 */
export function recomposedLeviDegrees(
  api: FixtureAPI,
  scalar: HarishChandraMatrix,
  targets: readonly Pick<HarishChandraCharacter, 'degree'>[],
): readonly ValuePolynomial[] {
  const degrees = targets.map((character) => api.CyclotomicHalfPolynomial.of(character.degree));
  const zero = api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([]));

  return Object.freeze(
    scalar.map((row) => {
      let result = zero;

      for (const [j, multiplicity] of row.entries()) {
        if (multiplicity !== 0n) {
          result = result.add(degrees[j].scale(multiplicity));
        }
      }

      return result.toRationalPolynomial();
    }),
  );
}
