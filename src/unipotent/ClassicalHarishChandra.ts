// Harish-Chandra series and relative Weyl conventions follow MIT Chevie.jl
// Lusztig.jl, Uch.jl, Symbols.jl and tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { rootdatum } from '../rootdata/RootDatumConstructors.js';
import type { Bipartition, ClassicalSymbol } from './ClassicalSymbols.js';
import { classicalBCCharacterProvider } from './ClassicalBCCharacters.js';
import { classicalStandardLevi } from './ClassicalLevi.js';
import { standardLeviDatum } from './LeviInput.js';
import {
  inducedCharacterDegrees,
  rationalLeviCharacterBasis,
  splitParabolicIndex,
} from './LeviCharacters.js';
import { signedLeviSchurProduct, bipartitionKey, exchangeB2Generators } from './SignedSchur.js';
import type { HarishChandraData } from './HarishChandraTypes.js';
import type { UnipotentCharacterParameter } from './UnipotentCharacterTypes.js';

function symbolPair(symbol: ClassicalSymbol): Bipartition {
  const partition = (row: readonly number[]): readonly number[] =>
    row
      .map((x, i) => x - i)
      .reverse()
      .filter((x) => x > 0);

  return [partition(symbol.rows[0]), partition(symbol.rows[1])];
}

function relativeCharacter(parameter: UnipotentCharacterParameter): {
  readonly defect: number;
  readonly pair: Bipartition;
} {
  if (parameter.kind === 'symbol') {
    return { defect: parameter.symbol.defect, pair: symbolPair(parameter.symbol) };
  }

  // A one-node classical factor is stored as A1. Partition (2) is the
  // trivial B1 character; (1,1) is its negative-color character.
  if (parameter.kind === 'partition' && parameter.parts.length === 1 && parameter.parts[0] === 2) {
    return { defect: 1, pair: [[1], []] };
  }

  if (parameter.kind === 'partition' && parameter.parts.join(',') === '1,1') {
    return { defect: 1, pair: [[], [1]] };
  }

  throw new Error('A classical Levi factor requires a symbol or an A1 partition');
}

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
    key: bipartitionKey(symbolPair(target.parameter.symbol)),
  }));
  const scalar = Object.freeze(
    leviCharacters.map((source) => {
      let relative = { defect: 1, pair: [[], []] as Bipartition };

      if (frame.classicalRank > 0) {
        relative = relativeCharacter(source.parameter.factors[0]);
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
