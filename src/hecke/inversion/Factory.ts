import type { HeckeElement } from '../HeckeElement.js';
import type { HeckeInverseOptions } from '../HeckeTypes.js';
import { resourceBound } from '../characters/products/TableIndex.js';

/** Invert an exact finite sum only when it is a unit over Q[x_1^±1,...,x_r^±1].
 * A single T-term uses its existing synchronous inverse, without enumeration.
 * Sums load the bounded support-parabolic calculation on demand. The algorithm
 * returns no rational-function denominators and checks both product identities.
 * @throws RangeError for zero/nonunits, invalid options or an exceeded allowance.
 * Exhausting an allowance does not determine whether the input is a unit. */
export async function invertHeckeElement(
  input: HeckeElement,
  options: HeckeInverseOptions = {},
): Promise<HeckeElement> {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Supply a finite Hecke inversion option record');
  }
  const maximumElements = resourceBound(options.maximumElements, 64n),
    maximumOperations = resourceBound(options.maximumOperations, 1000000n);
  if (input.terms.length === 1) {
    return input.inverse();
  }
  if (input.isZero) {
    throw new RangeError('Zero is not a unit in the Hecke algebra');
  }
  const { inverseFiniteSum } = await import('./Finite.js');
  return inverseFiniteSum(input, { maximumElements, maximumOperations });
}
