// Type-A partition conventions follow MIT Chevie.jl Uch.jl and tbl/weyla.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { directProduct } from '../rootdata/RootDatumProduct.js';
import type { ExactUnipotentCharacter } from './ExactCharacterTypes.js';
import { unipotentCharacters } from './UnipotentCharacters.js';
import type {
  PartitionCharacterParameter,
  ProductCharacterParameter,
  UnipotentCharacter,
} from './UnipotentCharacterTypes.js';

/** Narrow the standalone split-A catalog once for both Levi maps, retaining its literal partition order. */
export function typeAPartitionCharacters(
  input: RootDatum | RootDatumCoset,
): readonly UnipotentCharacter<PartitionCharacterParameter>[] {
  return Object.freeze(
    unipotentCharacters(input).characters.map(
      (character): UnipotentCharacter<PartitionCharacterParameter> => {
        if (character.parameter.kind !== 'partition') {
          throw new Error('Split type-A character parameters must be partitions');
        }

        return Object.freeze({ ...character, parameter: character.parameter });
      },
    ),
  );
}

/**
 * Tensor GL block catalogs in the Levi character basis, last factor fastest.
 * These models supply partitions and degrees; the actual integral Levi and its
 * coupled central quotient remain on the induction provider's separate lattice data.
 */
export function typeALeviCharacterBasis(
  blocks: readonly RootDatum[],
): readonly ExactUnipotentCharacter<ProductCharacterParameter>[] {
  return unipotentCharacters(directProduct(...blocks)).characters;
}
