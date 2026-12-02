// Type D restriction formulas follow MIT Chevie.jl src/tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, q, type LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import { evenSignedParameters, type EvenSignedParameter } from './ClassicalSymbols.js';
import { signedCharacter } from './SignedCharacters.js';
import { factorial, partitionCentralizer, symmetricCharacter } from './SymmetricCharacters.js';
export { evenSignedParameters } from './ClassicalSymbols.js';
export interface EvenSignedCharacterData {
  readonly characterParameters: readonly EvenSignedParameter[];
  readonly classParameters: readonly EvenSignedParameter[];
  readonly characters: readonly (readonly bigint[])[];
  readonly classSizes: readonly bigint[];
  readonly order: bigint;
  readonly gradedRegular: readonly LaurentPolynomial[];
}
const cache = new Map<number, EvenSignedCharacterData>();
export function evenSignedCharacterData(rank: number): EvenSignedCharacterData {
  const prior = cache.get(rank);
  if (prior) return prior;
  const parameters = evenSignedParameters(rank),
    order = 2n ** BigInt(rank - 1) * factorial(rank);
  let numerator = q.pow(rank).sub(1);
  for (let i = 1; i < rank; i++) numerator = numerator.mul(q.pow(2 * i).sub(1));
  const result = Object.freeze({
    characterParameters: parameters.characters,
    classParameters: parameters.classes,
    order,
    characters: Object.freeze(
      parameters.characters.map((character) =>
        Object.freeze(
          parameters.classes.map((c) => {
            const value = signedCharacter(character.partitions, c.partitions);
            if (character.degeneracy === undefined) return value;
            const difference =
              c.degeneracy === undefined
                ? 0n
                : 2n ** BigInt(c.partitions[0].length) *
                  symmetricCharacter(
                    character.partitions[0],
                    c.partitions[0].map((x) => x / 2),
                  ) *
                  (character.degeneracy === c.degeneracy ? 1n : -1n);
            if ((value + difference) % 2n !== 0n)
              throw new Error('Nonintegral split Weyl character');
            return (value + difference) / 2n;
          }),
        ),
      ),
    ),
    classSizes: Object.freeze(
      parameters.classes.map(
        ({ partitions: [positive, negative], degeneracy }) =>
          order /
          (partitionCentralizer(positive) *
            partitionCentralizer(negative) *
            2n ** BigInt(positive.length + negative.length - (degeneracy === undefined ? 1 : 0))),
      ),
    ),
    gradedRegular: Object.freeze(
      parameters.classes.map(({ partitions: [positive, negative] }) =>
        numerator.divExact(
          [...positive.map((i) => q.pow(i).sub(1)), ...negative.map((i) => q.pow(i).add(1))].reduce(
            (p, c) => p.mul(c),
            ONE,
          ),
        ),
      ),
    ),
  });
  cache.set(rank, result);
  return result;
}
