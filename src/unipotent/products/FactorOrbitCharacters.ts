import type {
  ExactUnipotentCharacterProvider,
  ExactUnipotentHarishChandraSeries,
} from '../ExactCharacterTypes.js';
import type { UnipotentCharacterParameter } from '../UnipotentCharacterTypes.js';
import { factorOrbitPolynomial } from './FactorOrbitSubstitution.js';

/**
 * Return-factor catalog over q^degree. Character and Fourier indices remain
 * those of the representative provider; the cuspidal Levi occupies every copy.
 * Frobenius phases are traces of the cyclic tensor extension, hence retain the
 * return phase rather than its degree-th power.
 */
export function factorOrbitCharacters(
  catalog: ExactUnipotentCharacterProvider<UnipotentCharacterParameter>,
  degree: number,
  rootCount: number,
): ExactUnipotentCharacterProvider<UnipotentCharacterParameter> {
  if (degree === 1) {
    return catalog;
  }
  const series = (s: ExactUnipotentHarishChandraSeries): ExactUnipotentHarishChandraSeries =>
    Object.freeze({
      ...s,
      parameterExponents: Object.freeze(s.parameterExponents.map((v) => degree * v)),
      levi: Object.freeze(
        Array.from({ length: degree }, (_, k) => s.levi.map((r) => k * rootCount + r)).flat(),
      ),
    });
  return Object.freeze({
    ...catalog,
    characters: Object.freeze(
      catalog.characters.map((c) =>
        Object.freeze({
          ...c,
          degree: factorOrbitPolynomial(c.degree, degree),
          fakeDegree: factorOrbitPolynomial(c.fakeDegree, degree),
          a: degree * c.a,
          A: degree * c.A,
        }),
      ),
    ),
    harishChandraSeries: Object.freeze(catalog.harishChandraSeries.map(series)),
    almostHarishChandraSeries: Object.freeze(catalog.almostHarishChandraSeries.map(series)),
  });
}
