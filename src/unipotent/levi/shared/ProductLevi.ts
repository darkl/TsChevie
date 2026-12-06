import type { LeviFactors } from './LeviInput.js';
import { directFactors } from '../../../rootdata/DirectFactors.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { tensorLeviData, type LeviFactorData, type LeviTensorData } from './LeviTensor.js';

/**
 * Certify an integral direct product and factor-preserving Frobenius, then
 * compose its exact factor maps in the caller's original lattices. Project
 * reflection words by deleting the other commuting factors' generators.
 * Explicit inputs retain their supplied rational factors, so a supported internal
 * D2 root interchange stays within its two-root factor rather than being split.
 * @throws RangeError for coupled or unverified lattice factors, factor-permuting
 * Frobenius, or an unsupported factor map. No map is inferred from the diagram alone.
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
  const parts = (factors ?? directFactors(group, coset)).map((factor) => {
    const selected = roots
      .filter((r) => factor.rootIndices.includes(r))
      .map((r) => factor.rootIndices.indexOf(r));
    const twist = word
      .filter((r) => factor.rootIndices.includes(r))
      .map((r) => factor.rootIndices.indexOf(r));
    const data = create(factor.input, selected, twist);
    return { rootIndices: factor.rootIndices, data, degreeIndex: index(data) };
  });
  return tensorLeviData(group, roots, word, parts, coset);
}
