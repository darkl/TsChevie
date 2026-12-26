import { ONE, q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { bipartitions, type Bipartition } from './ClassicalSymbols.js';
import { factorial, partitionCentralizer, rimHooks } from './SymmetricCharacters.js';

const characters = new Map<string, bigint>();

/** Murnaghan–Nakayama for C2 wreath S_n, with the color sign on negative cycles. */
export function signedCharacter(pair: Bipartition, cycles: Bipartition): bigint {
  if (cycles[0].length + cycles[1].length === 0) {
    if (pair[0].length + pair[1].length === 0) {
      return 1n;
    } else {
      return 0n;
    }
  }

  const key = JSON.stringify([pair, cycles]),
    cached = characters.get(key);

  if (cached !== undefined) {
    return cached;
  }

  const positive = cycles[0].length > 0;
  let length: number;
  let rest: Bipartition;

  if (positive) {
    length = cycles[0][0];
    rest = [cycles[0].slice(1), cycles[1]];
  } else {
    length = cycles[1][0];
    rest = [cycles[0], cycles[1].slice(1)];
  }

  let value = 0n;

  for (const component of [0, 1]) {
    for (const hook of rimHooks(pair[component], length)) {
      let next: Bipartition;

      if (component === 0) {
        next = [hook.inner, pair[1]];
      } else {
        next = [pair[0], hook.inner];
      }

      let sign = 1n;

      if (hook.height % 2 === 0) {
        sign = -1n;
      }

      if (!positive && component === 1) {
        sign = -sign;
      }

      value += sign * signedCharacter(next, rest);
    }
  }

  characters.set(key, value);

  return value;
}

export interface SignedCharacterData {
  readonly partitions: readonly Bipartition[];
  readonly characters: readonly (readonly bigint[])[];
  readonly classSizes: readonly bigint[];
  readonly order: bigint;
  readonly gradedRegular: readonly LaurentPolynomial[];
}
const cache = new Map<number, SignedCharacterData>();

/** Centralizer order of one signed cycle type in the hyperoctahedral group. */
export function signedCycleCentralizer([positive, negative]: Bipartition): bigint {
  return (
    partitionCentralizer(positive) *
    partitionCentralizer(negative) *
    2n ** BigInt(positive.length + negative.length)
  );
}

/** Characteristic polynomial det(qI − h) of a signed permutation in the reflection representation. */
export function signedCyclePolynomial([positive, negative]: Bipartition): LaurentPolynomial {
  let result = ONE;
  for (const length of positive) {
    result = result.mul(q.pow(length).sub(1));
  }
  for (const length of negative) {
    result = result.mul(q.pow(length).add(1));
  }
  return result;
}

/** Character table, class sizes and graded regular values in the same signed cycle order. */
export function signedCharacterData(rank: number): SignedCharacterData {
  const cached = cache.get(rank);

  if (cached !== undefined) {
    return cached;
  }

  const partitions = bipartitions(rank),
    order = 2n ** BigInt(rank) * factorial(rank);
  let numerator = ONE;

  for (let i = 1; i <= rank; i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }

  const result = Object.freeze({
    partitions,
    order,
    characters: Object.freeze(
      partitions.map((pair) =>
        Object.freeze(partitions.map((cycles) => signedCharacter(pair, cycles))),
      ),
    ),
    classSizes: Object.freeze(partitions.map((cycles) => order / signedCycleCentralizer(cycles))),
    gradedRegular: Object.freeze(
      partitions.map((cycles) => numerator.divExact(signedCyclePolynomial(cycles))),
    ),
  });
  cache.set(rank, result);

  return result;
}
