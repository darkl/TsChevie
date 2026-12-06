// Character labels/families follow MIT Chevie.jl Uch.jl and weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type {
  ProductCharacterParameter,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from '../../UnipotentCharacterTypes.js';
import { productName } from '../../products/ProductCombinatorics.js';
import { ClassicalDCharacterProvider } from '../ClassicalDCharacters.js';
import { splitSO4Datum } from './SO4Datum.js';
import { so4CharacterAxis, so4CharacterNames, so4RootTuples } from './SO4Data.js';

let cache: UnipotentCharacterProvider<ProductCharacterParameter> | undefined;

/**
 * Native root-component character parameters for the coupled SO4 lattice.
 * Unipotent degrees and Fourier data are transported from the rank-general D2
 * character formulas; no class records, values or factor lattice are constructed.
 */
export function splitSO4CharacterProvider(
  group: RootDatum,
  coset?: RootDatumCoset,
): UnipotentCharacterProvider<ProductCharacterParameter> {
  const quotient = splitSO4Datum(group, coset);

  if (cache !== undefined) {
    return cache;
  }

  const source = new ClassicalDCharacterProvider(quotient);
  const partitions = [Object.freeze([1, 1]), Object.freeze([2])];
  const series = (s: UnipotentHarishChandraSeries): UnipotentHarishChandraSeries =>
    Object.freeze({ ...s, cuspidalName: productName(['Id', 'Id']) });
  cache = Object.freeze({
    characters: Object.freeze(
      so4CharacterAxis.map((old, i) =>
        Object.freeze({
          ...source.characters[old],
          name: so4CharacterNames[i],
          parameter: Object.freeze({
            kind: 'product' as const,
            factors: Object.freeze(
              so4RootTuples[i].map((j) =>
                Object.freeze({ kind: 'partition' as const, parts: partitions[j] }),
              ),
            ),
          }),
        }),
      ),
    ),
    families: Object.freeze(
      so4CharacterAxis.map((old, i) => {
        const family = source.families.find((f) => f.characterIndices.includes(old));

        if (family === undefined || family.characterIndices.length !== 1) {
          throw new Error('D2 characters must have singleton Fourier families');
        }

        return Object.freeze({
          ...family,
          name: productName(['C_1', 'C_1']),
          labels: Object.freeze([productName(['', ''])]),
          characterIndices: Object.freeze([i]),
          specialCharacter: i,
          cospecialCharacter: i,
        });
      }),
    ),
    harishChandraSeries: Object.freeze(source.harishChandraSeries.map(series)),
    almostHarishChandraSeries: Object.freeze(source.almostHarishChandraSeries.map(series)),
  });
  return cache;
}
