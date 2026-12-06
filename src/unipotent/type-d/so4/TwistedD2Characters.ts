// Native orbit labels follow MIT Chevie.jl Uch.jl and weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type {
  PartitionCharacterParameter,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from '../../UnipotentCharacterTypes.js';
import { productName } from '../../products/ProductCombinatorics.js';
import { TwistedDUnipotentCharacterProvider } from '../TwistedDUnipotentCharacters.js';
import { twistedD2Datum } from './TwistedD2Datum.js';
import { twistedD2Partitions, twistedD2CharacterAxis } from './TwistedD2Data.js';

let cache: UnipotentCharacterProvider<PartitionCharacterParameter> | undefined;

/**
 * Standalone orbit-A1 records transported from the general twisted-D symbols.
 * Actual HC has relative A1 parameter q^2; the almost series retains the full
 * A1 x A1 Cartan and swapping Frobenius. Construction is independent of class tables.
 */
export function twistedD2CharacterProvider(
  group: RootDatum,
  coset?: RootDatumCoset,
): UnipotentCharacterProvider<PartitionCharacterParameter> {
  const datum = twistedD2Datum(group, coset);

  if (cache !== undefined) {
    return cache;
  }

  const raw = new TwistedDUnipotentCharacterProvider(datum.group, [0, 1]);
  const order = twistedD2CharacterAxis;
  const series = (s: UnipotentHarishChandraSeries): UnipotentHarishChandraSeries =>
    Object.freeze({
      ...s,
      cuspidalName: productName(['Id', 'Id']),
      characterIndices: Object.freeze(s.characterIndices.map((i) => order.indexOf(i))),
    });
  cache = Object.freeze({
    characters: Object.freeze(
      order.map((old, i) =>
        Object.freeze({
          ...raw.characters[old],
          parameter: Object.freeze({ kind: 'partition' as const, parts: twistedD2Partitions[i] }),
        }),
      ),
    ),
    families: Object.freeze(
      order.map((old, i) => {
        const family = raw.families.find((f) => f.characterIndices.includes(old));

        if (family === undefined || family.characterIndices.length !== 1) {
          throw new Error('Twisted D2 characters require singleton Fourier families');
        }

        return Object.freeze({
          ...family,
          name: 'C_1',
          labels: Object.freeze(['']),
          characterIndices: Object.freeze([i]),
          specialCharacter: i,
          cospecialCharacter: i,
        });
      }),
    ),
    harishChandraSeries: Object.freeze(raw.harishChandraSeries.map(series)),
    almostHarishChandraSeries: Object.freeze(raw.almostHarishChandraSeries.map(series)),
  });
  return cache;
}
