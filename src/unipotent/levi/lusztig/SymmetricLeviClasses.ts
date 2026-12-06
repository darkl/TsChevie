// Preferred A-type extensions follow MIT Chevie.jl Lusztig.jl,
// tbl/weyld.jl / tbl/weyl2d.jl and tbl/weyl2a.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001;
// Frank Luebeck & Jean Michel (C) 1992-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { WeylClasses } from '../shared/EvenSignedInduction.js';
import {
  factorial,
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../../classical/characters/SymmetricCharacters.js';
import { typeADegreeBounds } from '../../type-a/TypeADegrees.js';
import type { UnipotentCharacter } from '../../UnipotentCharacterTypes.js';

function symmetricWord(roots: readonly number[], cycles: readonly number[]): number[] {
  const word: number[] = [];
  let offset = 0;

  for (const length of cycles) {
    for (let i = 0; i < length - 1; i++) {
      word.push(roots[offset + i]);
    }
    offset += length;
  }

  return word;
}

function longestWord(roots: readonly number[]): number[] {
  const word: number[] = [];

  for (let end = roots.length; end > 0; end--) {
    word.push(...roots.slice(0, end));
  }

  return word;
}

/**
 * Preferred symmetric Weyl-coset classes in the supplied actual A-chain.
 * Each cycle partition contributes its exact size, ambient reflection word
 * and values parallel to the partition catalog. Unitary factors append the
 * longest-element correction and combine the preferred extension with the
 * singleton source Fourier sign (-1)^A. Frobenius-cycle callers use one
 * representative block; the remaining tensor factors cancel in the inner product.
 * @throws Error if a source catalog contains a nonpartition parameter.
 */
export function symmetricLeviCosetClasses(
  roots: readonly number[],
  characters: readonly UnipotentCharacter[],
  unitary: boolean,
): WeylClasses {
  const size = roots.length + 1;
  const order = factorial(size);
  let correction: readonly number[] = [];

  if (unitary) {
    correction = longestWord(roots);
  }

  return {
    order,
    classes: integerPartitions(size).map((cycles) => ({
      word: [...symmetricWord(roots, cycles), ...correction],
      size: order / partitionCentralizer(cycles),
      values: characters.map((character) => {
        if (character.parameter.kind !== 'partition') {
          throw new Error('A rational A factor requires a partition');
        }

        let value = symmetricCharacter(character.parameter.parts, cycles);
        // Combine preferred extension (-1)^a and unitary Fourier (-1)^(a+A).
        if (unitary && typeADegreeBounds(character.parameter.parts).A % 2 !== 0) {
          value = -value;
        }

        return value;
      }),
    })),
  };
}
