// Type D restriction formulas follow MIT Chevie.jl src/tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, q, type LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import {
  evenSignedParameters,
  type EvenSignedParameter,
} from '../classical/characters/ClassicalSymbols.js';
import { signedCharacter } from '../classical/characters/SignedCharacters.js';
import {
  factorial,
  partitionCentralizer,
  symmetricCharacter,
} from '../classical/characters/SymmetricCharacters.js';
export { evenSignedParameters } from '../classical/characters/ClassicalSymbols.js';
/**
 * Evaluate a W(D_n) irreducible on an even signed cycle type. Equal bipartitions
 * retain their constituent index. On split all-even positive classes, the
 * constituent difference is 2^(number of cycles) times the symmetric character
 * at the halved cycle partition; matching indices choose its positive sign.
 */
export function evenSignedCharacterValue(
  character: EvenSignedParameter,
  cycle: EvenSignedParameter,
): bigint {
  const value = signedCharacter(character.partitions, cycle.partitions);

  if (character.degeneracy === undefined) {
    return value;
  }

  let difference = 0n;

  if (cycle.degeneracy !== undefined) {
    difference =
      2n ** BigInt(cycle.partitions[0].length) *
      symmetricCharacter(
        character.partitions[0],
        cycle.partitions[0].map((x) => x / 2),
      );

    if (character.degeneracy !== cycle.degeneracy) {
      difference = -difference;
    }
  }

  if ((value + difference) % 2n !== 0n) {
    throw new Error('Nonintegral split Weyl character');
  }

  return (value + difference) / 2n;
}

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

  if (prior) {
    return prior;
  }

  const parameters = evenSignedParameters(rank),
    order = 2n ** BigInt(rank - 1) * factorial(rank);
  let numerator = q.pow(rank).sub(1);

  for (let i = 1; i < rank; i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }

  const result = Object.freeze({
    characterParameters: parameters.characters,
    classParameters: parameters.classes,
    order,
    characters: Object.freeze(
      parameters.characters.map((character) =>
        Object.freeze(parameters.classes.map((c) => evenSignedCharacterValue(character, c))),
      ),
    ),
    classSizes: Object.freeze(
      parameters.classes.map(({ partitions: [positive, negative], degeneracy }) => {
        let exponent = positive.length + negative.length;

        if (degeneracy === undefined) {
          exponent--;
        }

        return (
          order /
          (partitionCentralizer(positive) * partitionCentralizer(negative) * 2n ** BigInt(exponent))
        );
      }),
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
