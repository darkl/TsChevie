import type { LeviFactors } from './LeviInput.js';
import { directFactorOrbits } from '../../../rootdata/DirectFactorOrbits.js';
import type { DirectFactorOrbit } from '../../../rootdata/DirectFactorOrbits.js';
import { leviFactorOrbitPart } from './LeviFactorOrbit.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { tensorLeviData, type LeviFactorData, type LeviTensorData } from './LeviTensor.js';

/**
 * Compose supported maps on certified integral factors. Fixed factors tensor
 * directly; a length-d Frobenius orbit uses one provider with its ordered
 * return twist and exact substitution q -> q^d. Explicit inputs retain their
 * supplied rational factors, including supported internal D2 interchanges.
 * The actual ambient and Levi lattices and full wF remain on the tensor result.
 * @throws RangeError for uncertified lattices, an action not permuting whole
 * lattice blocks, a nonnormalizing Levi twist, or an unsupported return provider.
 */
export function productLeviData<T extends LeviFactorData>(
  group: RootDatum,
  roots: readonly number[],
  word: readonly number[],
  coset: RootDatumCoset | undefined,
  create: (
    input: RootDatum | RootDatumCoset,
    roots: readonly number[],
    word: readonly number[],
  ) => T,
  index: (data: T) => LaurentPolynomial,
  factors?: LeviFactors,
): LeviTensorData {
  let orbits: readonly DirectFactorOrbit[];
  if (factors === undefined) {
    orbits = directFactorOrbits(group, coset);
  } else {
    orbits = factors.map((factor) => ({
      ...factor,
      rootCycle: [factor.rootIndices],
      extensionDegree: 1,
    }));
  }
  const parts = orbits.map((orbit) =>
    leviFactorOrbitPart(orbit, roots, word, coset, create, index),
  );
  return tensorLeviData(group, roots, word, parts, coset);
}
