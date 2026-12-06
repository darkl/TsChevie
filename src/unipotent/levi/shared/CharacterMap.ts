import { integer } from '../../../algebra/Rational.js';

/**
 * Apply an integral map in source-row/target-column convention to a virtual character.
 * Both irreducible bases are nonempty, including the one-character torus boundary.
 */
export function applyCharacterMap(
  scalar: readonly (readonly bigint[])[],
  coefficients: readonly (number | bigint)[],
  name: string,
): readonly bigint[] {
  if (coefficients.length !== scalar.length) {
    throw new RangeError(`${name} coefficient vector must match the source character basis`);
  }

  // Array.from visits holes as undefined, so integer validation rejects sparse vectors.
  const values = Array.from(coefficients, integer);
  return Object.freeze(
    scalar[0].map((_, j) => values.reduce((sum, value, i) => sum + value * scalar[i][j], 0n)),
  );
}
