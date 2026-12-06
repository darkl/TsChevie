// Harish-Chandra series and relative Weyl conventions follow MIT Chevie.jl
// Lusztig.jl, Uch.jl, Symbols.jl and tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import type { Bipartition } from '../../classical/characters/ClassicalSymbols.js';
import {
  classicalRelativeCharacter,
  symbolBipartition,
} from '../shared/ClassicalLeviCharacters.js';
import { classicalBCCharacterProvider } from '../../classical/characters/ClassicalBCCharacters.js';
import { classicalStandardLevi } from '../shared/ClassicalLevi.js';
import { standardLeviDatum } from '../shared/LeviInput.js';
import {
  inducedCharacterDegrees,
  rationalLeviCharacterBasis,
  splitParabolicIndex,
} from '../shared/LeviCharacters.js';
import {
  signedLeviSchurProduct,
  bipartitionKey,
  exchangeB2Generators,
} from '../shared/SignedSchur.js';
import type { HarishChandraData } from './HarishChandraTypes.js';

/**
 * Assemble split B/C Harish-Chandra maps without class records or value tables.
 * An odd-defect symbol has cuspidal rank (defect^2-1)/4 and a relative B rank.
 * Induction preserves that defect and induces its relative bipartition together
 * with the GL-factor partitions. Central isogenies change the retained Levi
 * lattice while preserving these character multiplicities.
 */
export function classicalHarishChandraData(
  group: RootDatum,
  indices: readonly number[],
  coset?: RootDatumCoset,
): HarishChandraData {
  if (coset !== undefined && !group.components[0].indices.every((i) => coset.phi[i] === i)) {
    throw new RangeError('B/C Harish-Chandra induction requires the split diagram action');
  }

  const frame = classicalStandardLevi(group, indices);
  const models = frame.blockSizes.map((n) => rootdatum('gl', n));
  let offset = 0;
  let exchangeClassicalFrame = false;

  if (frame.classicalRank > 0) {
    const model = standardLeviDatum(group, frame.classicalRoots);
    models.unshift(model);
    offset = 1;

    // Canonical B2 identification reverses a two-node C frame. The source
    // catalog uses that canonical frame; the ambient chain fixes its embedding.
    exchangeClassicalFrame = frame.classicalRank === 2 && model.components[0].indices[0] !== 0;
  }

  const leviCharacters = rationalLeviCharacterBasis(models);
  const groupCharacters = classicalBCCharacterProvider(group, coset).characters;
  const targets = groupCharacters.map((target) => ({
    defect: target.parameter.symbol.defect,
    key: bipartitionKey(symbolBipartition(target.parameter.symbol)),
  }));
  const scalar = Object.freeze(
    leviCharacters.map((source) => {
      let relative = { defect: 1, pair: [[], []] as Bipartition };

      if (frame.classicalRank > 0) {
        relative = classicalRelativeCharacter(source.parameter.factors[0]);
      }

      if (exchangeClassicalFrame && relative.defect === 1) {
        relative = { ...relative, pair: exchangeB2Generators(relative.pair) };
      }

      const factors = source.parameter.factors.slice(offset).map((p) => {
        if (p.kind !== 'partition') {
          throw new Error('A GL Levi factor requires a partition');
        }

        return p.parts;
      });
      const expansion = signedLeviSchurProduct(relative.pair, factors);
      return Object.freeze(
        targets.map((target) => {
          if (target.defect !== relative.defect) {
            return 0n;
          }

          return expansion.get(target.key) ?? 0n;
        }),
      );
    }),
  );
  const parabolicIndex = splitParabolicIndex(group, frame.levi);
  let data: HarishChandraData = {
    group,
    ...frame,
    leviSimpleRoots: indices,
    leviCharacters,
    groupCharacters,
    scalar,
    parabolicIndex,
    inducedDegrees: inducedCharacterDegrees(leviCharacters, parabolicIndex),
  };

  if (coset !== undefined) {
    data = { ...data, coset, leviCoset: new RootDatumCoset(frame.levi, coset.F) };
  }

  return Object.freeze(data);
}
