// Ree F4 and relative Suzuki coset characters follow MIT Chevie.jl
// src/tbl/weyl2f4.jl and src/tbl/cox2i.jl.
// Relative coset: Meinolf Geck, Jean Michel; Copyright (C) 1992-2001 The Chevie Team.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { LaurentPolynomial, q } from '../../algebra/LaurentPolynomial.js';
import { identity, multiply, type Matrix } from '../../algebra/Matrix.js';
import { Rational } from '../../algebra/Rational.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { f4WeylCharacterNames } from './F4Characters.js';
import { ReeFrobenius } from '../../rootdata/ReeFrobenius.js';
import type { WeylCharacterData } from '../green/GreenKernel.js';

interface ReeF4CharacterData extends WeylCharacterData {
  readonly relativeRank: number;
  readonly relativePositiveRoots: number;
  readonly iccCharacterNames: readonly string[];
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

interface ReeCharacterFrame {
  readonly reflections: readonly Matrix[];
  readonly pullback: Matrix;
}

interface ReeCharacterProfile {
  readonly positiveRoots: number;
  readonly characters: WeylCharacterData['characters'];
  readonly characterNorms: readonly bigint[];
  readonly characterNames: readonly string[];
  readonly iccCharacterNames: readonly string[];
  readonly restrictions: readonly number[];
  readonly classNames: readonly string[];
  readonly classWords: Matrix;
  readonly classSizes: readonly bigint[];
  readonly order: bigint;
  readonly degreeSigns: readonly (readonly [number, number])[];
  readonly frame: () => ReeCharacterFrame;
}

// These are relative cosets within Ree F4: principal F4, Suzuki B2 and the
// trivial group. Their integral frames retain the exceptional root multipliers.
const profiles: ReadonlyMap<number, ReeCharacterProfile> = new Map([
  [
    4,
    {
      positiveRoots: 24,
      characters,
      characterNorms,
      characterNames: reeF4CharacterNames,
      iccCharacterNames: Object.freeze(reeF4Restrictions.map((i) => f4WeylCharacterNames[i])),
      restrictions: reeF4Restrictions,
      classNames,
      classWords,
      classSizes: Object.freeze([72n, 144n, 288n, 96n, 96n, 144n, 72n, 192n, 24n, 12n, 12n]),
      order: 1152n,
      degreeSigns: Object.freeze([
        [2, 1],
        [6, -1],
        [8, 1],
        [12, -1],
      ] as const),
      frame: () => {
        const frobenius = new ReeFrobenius();

        return { reflections: frobenius.W.reflectionMatrices, pullback: frobenius.J };
      },
    },
  ],
  [
    2,
    {
      positiveRoots: 4,
      characters: Object.freeze([
        Object.freeze([1n, 1n, 1n]),
        Object.freeze([1n, -1n, -1n]),
        Object.freeze([0n, -1n, 1n]),
      ]),
      characterNorms: Object.freeze([1n, 1n, 2n]),
      characterNames: Object.freeze(['2.', '.11', '1.1']),
      iccCharacterNames: Object.freeze(['2.', '.11', '1.1']),
      restrictions: Object.freeze([3, 2, 1]),
      classNames: Object.freeze(['', '1', '121']),
      classWords: Object.freeze([Object.freeze([]), Object.freeze([0]), Object.freeze([0, 1, 0])]),
      classSizes: Object.freeze([4n, 2n, 2n]),
      order: 8n,
      degreeSigns: Object.freeze([
        [2, 1],
        [4, -1],
      ] as const),
      frame: () => {
        // Coroot-first Cartan, in the relative short,long order.
        const datum = new RootDatum(
          [
            [1, 0],
            [0, 1],
          ],
          [
            [2, -2],
            [-1, 2],
          ],
        );

        return {
          reflections: datum.reflectionMatrices,
          pullback: [
            [0, 1],
            [2, 0],
          ],
        };
      },
    },
  ],
  [
    0,
    {
      positiveRoots: 0,
      characters: Object.freeze([Object.freeze([1n])]),
      characterNorms: Object.freeze([1n]),
      characterNames: Object.freeze(['Id']),
      iccCharacterNames: Object.freeze(['Id']),
      restrictions: Object.freeze([0]),
      classNames: Object.freeze(['']),
      classWords: Object.freeze([Object.freeze([])]),
      classSizes: Object.freeze([1n]),
      order: 1n,
      degreeSigns: Object.freeze([]),
      frame: () => ({ reflections: [], pullback: [] }),
    },
  ],
]);

const cache = new Map<number, ReeF4CharacterData>();

/**
 * Return integralized relative coset characters and determinants in t=2^m.
 * relativeRank selects F4 (4, the default), Suzuki B2 (2) or a singleton (0).
 * If chi_i=a_i*C_i, characterNorms stores a_i² and C_i is integral. The
 * graded regular pairing includes 2^((24+relativeRank-4)/2) from v=sqrt(2)*t.
 * Thus the shared kernel factors A^-1*M*A^-1 with diagonal t^dimBu; the provider
 * restores the separate row and column scales. Data is lazy and shared across
 * paired-root frames, while words distinguish repeated principal 8a labels.
 * @throws RangeError for a relative rank outside the seven stable Ree blocks.
 */
export function reeF4CharacterData(relativeRank: number = 4): ReeF4CharacterData {
  const prior = cache.get(relativeRank);

  if (prior !== undefined) {
    return prior;
  }

  const profile = profiles.get(relativeRank);

  if (profile === undefined) {
    throw new RangeError('Ree F4 relative rank must be 0, 2 or 4');
  }

  const frame = profile.frame();
  const torusDeterminants = Object.freeze(
    profile.classWords.map((word) => {
      let w = identity(relativeRank);

      for (const generator of word) {
        w = multiply(w, frame.reflections[generator]);
      }

      return determinantPolynomial(multiply(w, frame.pullback));
    }),
  );
  let top = new LaurentPolynomial([1]);

  for (const [degree, sign] of profile.degreeSigns) {
    top = top.mul(
      q
        .pow(degree)
        .mul(2n ** BigInt(degree / 2))
        .sub(sign),
    );
  }

  const rootScale = 2n ** BigInt(relativeRank / 2);
  const pairingScale = 2n ** BigInt((20 + relativeRank) / 2);
  const gradedRegular = Object.freeze(
    torusDeterminants.map((polynomial) => {
      // det(vI-wF)=(sqrt(2)*t)^r*det(I-wJ/(2t)). All relative ranks
      // are even; integral J makes the resulting coefficients integral.
      const coefficients = Array.from({ length: relativeRank + 1 }, (_, k) =>
        new Rational(rootScale * polynomial.coefficient(k), 2n ** BigInt(k)).toBigInt(),
      ).reverse();
      const denominator = new LaurentPolynomial(coefficients);

      return top.divExact(denominator).mul(pairingScale);
    }),
  );
  const result: ReeF4CharacterData = Object.freeze({
    relativeRank,
    relativePositiveRoots: profile.positiveRoots,
    characters: profile.characters,
    classSizes: profile.classSizes,
    order: profile.order,
    gradedRegular,
    classNames: profile.classNames,
    classWords: profile.classWords,
    characterNames: profile.characterNames,
    iccCharacterNames: profile.iccCharacterNames,
    restrictions: profile.restrictions,
    characterNorms: profile.characterNorms,
    torusDeterminants,
  });
  cache.set(relativeRank, result);

  return result;
}
