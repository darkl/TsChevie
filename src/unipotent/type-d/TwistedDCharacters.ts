// Preferred extensions and coset classes follow MIT Chevie.jl tbl/weyl2d.jl.
// (C) Frank Luebeck 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, q } from '../../algebra/LaurentPolynomial.js';
import {
  bipartitions,
  comparePartitions,
  symbolFromBipartition,
  type Bipartition,
} from '../classical/characters/ClassicalSymbols.js';
import type { WeylCharacterData } from '../green/GreenKernel.js';
import { signedCharacter } from '../classical/characters/SignedCharacters.js';
import { factorial, partitionCentralizer } from '../classical/characters/SymmetricCharacters.js';

interface TwistedDCharacterData extends WeylCharacterData {
  readonly characterParameters: readonly Bipartition[];
  readonly classParameters: readonly Bipartition[];
}

const cache = new Map<number, TwistedDCharacterData>();

/** Preferred extensions: the smallest unpaired beta entry lies in the second row. */
export function twistedDCharacterParameters(rank: number): readonly Bipartition[] {
  return bipartitions(rank).filter((pair) => {
    const rows = symbolFromBipartition(pair, 0);

    return comparePartitions(rows[0], rows[1]) > 0;
  });
}

/**
 * Character data on the nontrivial D coset in the signed permutation group.
 * Classes have an odd number of negative cycles; each centralizer in D has
 * half the order of its signed-group centralizer. Preferred extensions restrict signed characters.
 * The graded numerator is (q^rank+1) times prod(q^(2i)-1), 1<=i<rank.
 */
export function twistedDCharacterData(rank: number): TwistedDCharacterData {
  const prior = cache.get(rank);

  if (prior) {
    return prior;
  }

  const characters = twistedDCharacterParameters(rank);
  const classes = bipartitions(rank).filter((pair) => pair[1].length % 2 !== 0);
  const order = 2n ** BigInt(rank - 1) * factorial(rank);
  let numerator = q.pow(rank).add(1);

  for (let i = 1; i < rank; i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }

  const result = Object.freeze({
    characterParameters: Object.freeze(characters),
    classParameters: Object.freeze(classes),
    order,
    characters: Object.freeze(
      characters.map((character) =>
        Object.freeze(classes.map((c) => signedCharacter(character, c))),
      ),
    ),
    classSizes: Object.freeze(
      classes.map(
        ([positive, negative]) =>
          order /
          (partitionCentralizer(positive) *
            partitionCentralizer(negative) *
            2n ** BigInt(positive.length + negative.length - 1)),
      ),
    ),
    gradedRegular: Object.freeze(
      classes.map(([positive, negative]) =>
        numerator.divExact(
          [...positive.map((i) => q.pow(i).sub(1)), ...negative.map((i) => q.pow(i).add(1))].reduce(
            (product, factor) => product.mul(factor),
            ONE,
          ),
        ),
      ),
    ),
  });
  cache.set(rank, result);

  return result;
}
