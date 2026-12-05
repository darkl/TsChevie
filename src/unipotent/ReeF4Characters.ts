// Ree F4 coset characters follow MIT Chevie.jl src/tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { LaurentPolynomial, q } from '../algebra/LaurentPolynomial.js';
import { identity, multiply, type Matrix } from '../algebra/Matrix.js';
import { Rational } from '../algebra/Rational.js';
import { ReeFrobenius } from '../rootdata/ReeFrobenius.js';
import type { WeylCharacterData } from './GreenKernel.js';

interface ReeF4CharacterData extends WeylCharacterData {
  readonly classNames: readonly string[];
  readonly classWords: Matrix;
  readonly characterNames: readonly string[];
  readonly restrictions: readonly number[];
  /** Values a_i² for chi_i=a_i*C_i; each squared normalization factor is 1 or 2. */
  readonly characterNorms: readonly bigint[];
  readonly torusDeterminants: readonly LaurentPolynomial[];
}

const classNames = Object.freeze([
  '2a',
  '8a',
  '4a',
  '24a',
  '24b',
  '8a',
  '8b',
  '12a',
  '4b',
  '8c',
  '8d',
]);

const classWords = Object.freeze([
  Object.freeze([]),
  Object.freeze([1, 2, 1]),
  Object.freeze([0]),
  Object.freeze([0, 1, 0, 2, 1, 0, 3, 2, 1, 0]),
  Object.freeze([0, 1]),
  Object.freeze([1]),
  Object.freeze([0, 1, 0, 2, 1, 0, 2, 1]),
  Object.freeze([0, 1, 2, 1]),
  Object.freeze([0, 1, 0, 2, 1, 0, 2, 1, 3, 2, 1, 0]),
  Object.freeze([0, 1, 0, 2, 1, 0, 2, 1, 3, 2, 1, 0, 2, 1, 3, 2, 1, 0]),
  Object.freeze([0, 1, 0, 2, 1, 0]),
]);

/** Preferred Kondo labels for the eleven Frobenius-stable F4 characters. */
export const reeF4CharacterNames = Object.freeze([
  '1_1',
  '1_4',
  '4_1',
  '9_1',
  '9_4',
  '6_1',
  '6_2',
  '12',
  '4_2',
  '4_5',
  '16',
]);

/** Zero-based restrictions to the split Alvis-Carter character order. */
export const reeF4Restrictions = Object.freeze([0, 3, 8, 9, 12, 13, 14, 15, 16, 19, 24]);

const characterNorms = Object.freeze([1n, 1n, 1n, 1n, 1n, 1n, 1n, 1n, 2n, 2n, 2n]);

const characters = Object.freeze([
  Object.freeze([1n, 1n, 1n, 1n, 1n, 1n, 1n, 1n, 1n, 1n, 1n]),
  Object.freeze([1n, -1n, -1n, 1n, 1n, -1n, 1n, 1n, 1n, 1n, 1n]),
  Object.freeze([2n, 0n, 0n, -1n, -1n, 0n, 2n, -1n, 2n, 2n, 2n]),
  Object.freeze([1n, 1n, -1n, 0n, 0n, 1n, -1n, 0n, -3n, 3n, 3n]),
  Object.freeze([-1n, 1n, -1n, 0n, 0n, 1n, 1n, 0n, 3n, -3n, -3n]),
  Object.freeze([0n, 0n, 0n, 1n, 1n, 0n, 2n, -1n, -4n, -2n, -2n]),
  Object.freeze([-2n, 0n, 0n, 1n, 1n, 0n, 0n, -1n, 2n, 4n, 4n]),
  Object.freeze([2n, 0n, 0n, 1n, 1n, 0n, -2n, -1n, 2n, -2n, -2n]),
  Object.freeze([0n, -1n, 0n, -1n, 1n, 1n, 0n, 0n, 0n, -2n, 2n]),
  Object.freeze([0n, -1n, 0n, 1n, -1n, 1n, 0n, 0n, 0n, 2n, -2n]),
  Object.freeze([0n, 0n, 0n, 1n, -1n, 0n, 0n, 0n, 0n, -4n, 4n]),
]);

// Newton identities compute det(I-t*A) directly from integral traces. No
// eigenvalue approximations or characteristic-polynomial table is needed.
function determinantPolynomial(matrix: Matrix): LaurentPolynomial {
  const coefficients: bigint[] = [1n];
  const traces: bigint[] = [];
  let power = identity(matrix.length);

  for (let k = 1; k <= matrix.length; k++) {
    power = multiply(power, matrix);
    traces.push(power.reduce((sum, row, i) => sum + BigInt(row[i]), 0n));
    let numerator = 0n;

    for (let j = 1; j <= k; j++) {
      numerator -= coefficients[k - j] * traces[j - 1];
    }

    if (numerator % BigInt(k) !== 0n) {
      throw new Error('Integral Ree determinant trace did not divide exactly');
    }

    coefficients.push(numerator / BigInt(k));
  }

  return new LaurentPolynomial(coefficients);
}

let cached: ReeF4CharacterData | undefined;

/**
 * Return the preferred eleven coset characters and determinant data in t=2^m.
 * Remove a_i=sqrt(2) from the last three character rows, so C_i is integral.
 * gradedRegular contains the additional 2^12 from (sqrt(Q))^24=(sqrt(2)*t)^24.
 * Thus the shared kernel factors A^-1*M*A^-1 with diagonal normalization t^dimBu.
 * This data is lazy and shared across paired-root frames; class words identify
 * the two distinct rows printed 8a by CHEVIE.
 */
export function reeF4CharacterData(): ReeF4CharacterData {
  if (cached !== undefined) {
    return cached;
  }

  const frobenius = new ReeFrobenius();
  const torusDeterminants = Object.freeze(
    classWords.map((word) => {
      let w = identity(4);

      for (const generator of word) {
        w = multiply(w, frobenius.W.reflectionMatrices[generator]);
      }

      return determinantPolynomial(multiply(w, frobenius.J));
    }),
  );
  let top = new LaurentPolynomial([1]);

  for (const [degree, sign] of [
    [2, 1],
    [6, -1],
    [8, 1],
    [12, -1],
  ]) {
    top = top.mul(
      q
        .pow(degree)
        .mul(2n ** BigInt(degree / 2))
        .sub(sign),
    );
  }

  const gradedRegular = Object.freeze(
    torusDeterminants.map((polynomial) => {
      // det(vI-wF)=4*t^4*det(I-wJ/(2t)), where v=sqrt(Q)=sqrt(2)*t.
      const coefficients = Array.from({ length: 5 }, (_, k) =>
        new Rational(4n * polynomial.coefficient(k), 2n ** BigInt(k)).toBigInt(),
      ).reverse();
      const denominator = new LaurentPolynomial(coefficients);

      return top.divExact(denominator).mul(4096);
    }),
  );

  cached = Object.freeze({
    characters,
    classSizes: Object.freeze([72n, 144n, 288n, 96n, 96n, 144n, 72n, 192n, 24n, 12n, 12n]),
    order: 1152n,
    gradedRegular,
    classNames,
    classWords,
    characterNames: reeF4CharacterNames,
    restrictions: reeF4Restrictions,
    characterNorms,
    torusDeterminants,
  });

  return cached;
}
