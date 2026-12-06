import { Rational } from '../../../algebra/Rational.js';
import type { HarishChandraMatrix } from '../harish-chandra/HarishChandraTypes.js';
import type { UnipotentCharacterFamily } from '../../UnipotentCharacterTypes.js';

/**
 * Convert an almost-character induction matrix to actual irreducibles as
 * S_L^T A S_G. The first source factor has Fourier families; the remaining
 * tensor slots have identity Fourier matrices and vary with the given stride.
 * Rows/columns within every Fourier block retain their catalog indices.
 * @throws RangeError if the preferred-extension result is not integral.
 */
export function fourierLeviMap(
  almost: HarishChandraMatrix,
  sourceFamilies: readonly UnipotentCharacterFamily[],
  sourceStride: number,
  targetFamilies: readonly UnipotentCharacterFamily[],
): HarishChandraMatrix {
  const target = almost.map((row) => {
    const result = Array<Rational>(row.length).fill(new Rational(0));

    for (const family of targetFamilies) {
      for (const [j, column] of family.characterIndices.entries()) {
        result[column] = family.characterIndices.reduce(
          (sum, k, i) => sum.add(family.fourier[i][j].mul(row[k])),
          new Rational(0),
        );
      }
    }

    return result;
  });

  if (sourceFamilies.length === 0) {
    return Object.freeze(target.map((row) => Object.freeze(row.map((v) => v.toBigInt()))));
  }

  const result = target.map((row) => Array<Rational>(row.length).fill(new Rational(0)));

  for (const family of sourceFamilies) {
    for (const [j, actual] of family.characterIndices.entries()) {
      for (const [i, almostIndex] of family.characterIndices.entries()) {
        const coefficient = family.fourier[i][j];

        if (coefficient.numerator === 0n) {
          continue;
        }

        for (let tuple = 0; tuple < sourceStride; tuple++) {
          const from = target[almostIndex * sourceStride + tuple];
          const into = result[actual * sourceStride + tuple];

          for (let column = 0; column < from.length; column++) {
            into[column] = into[column].add(coefficient.mul(from[column]));
          }
        }
      }
    }
  }

  return Object.freeze(result.map((row) => Object.freeze(row.map((v) => v.toBigInt()))));
}
