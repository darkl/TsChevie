// MIT Chevie.jl Uch.jl, Symbols.jl, Families.jl and tbl/weylbc.jl conventions.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ZERO } from '../../../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../../../algebra/Matrix.js';
import { cartanmat } from '../../../coxeter/CartanFamilies.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { bipartitions, classicalSymbols } from './ClassicalSymbols.js';
import {
  signedFakeDegrees,
  symbolFamilyDegrees,
  symbolEigenvalue,
  mapSeriesLevi,
} from './ClassicalCharacterData.js';
import { partitionName } from './PartitionNames.js';
import type {
  SymbolCharacterParameter,
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from '../../UnipotentCharacterTypes.js';

const cache = new Map<number, UnipotentCharacterProvider<SymbolCharacterParameter>>();

function characterData(rank: number): UnipotentCharacterProvider<SymbolCharacterParameter> {
  const cached = cache.get(rank);

  if (cached !== undefined) {
    return cached;
  }

  const symbols = classicalSymbols(rank);
  const fake = signedFakeDegrees(rank);
  const { degrees: generic, families } = symbolFamilyDegrees(symbols, fake);
  const names = Array<string>(symbols.length);

  const series: UnipotentHarishChandraSeries[] = [];
  let offset = 0;

  // Odd defect d induces from cuspidal rank (d^2-1)/4; the remainder
  // is a relative signed-permutation group, ordered by its bipartitions.
  for (let defect = 1; (defect * defect - 1) / 4 <= rank; defect += 2) {
    const base = (defect * defect - 1) / 4;
    const relativeRank = rank - base;
    const pairs = bipartitions(relativeRank);
    const indices = pairs.map((_, i) => offset + i);

    if (relativeRank === 1) {
      indices.reverse();
    }

    let cuspidalName = 'Id';
    let label = '';

    if (base > 0) {
      label = `B${base}`;
      let subscript = String(base);

      if (base >= 10) {
        subscript = `{${subscript}}`;
      }

      cuspidalName = `B_${subscript}`;
    }

    for (const [i, index] of indices.entries()) {
      let relative = pairs[i].map(partitionName).join('.');

      if (relativeRank === 0) {
        relative = '';
      } else if (relativeRank === 1) {
        if (i === 0) {
          relative = '11';
        } else {
          relative = '2';
        }
      }

      if (base === 0) {
        names[index] = relative;
      } else if (relativeRank === 0) {
        names[index] = label;
      } else {
        names[index] = label + ':' + relative;
      }
    }

    let type: 'A' | 'B' = 'B';

    if (relativeRank <= 1) {
      type = 'A';
    }

    // Retain CHEVIE's stored cuspidal parameter [defect] even at relative rank zero.
    series.push(
      Object.freeze({
        relativeRank,
        relativeCartan: freezeMatrix(cartanmat(type, relativeRank)),
        levi: Object.freeze(Array.from({ length: base }, (_, i) => i)),
        characterIndices: Object.freeze(indices),
        parameterExponents: Object.freeze([
          defect,
          ...Array<number>(Math.max(0, relativeRank - 1)).fill(1),
        ]),
        cuspidalName,
        frobeniusEigenvalue: symbolEigenvalue(defect),
      }),
    );
    offset += pairs.length;
  }

  const characters: readonly UnipotentCharacter<SymbolCharacterParameter>[] = Object.freeze(
    symbols.map((symbol, i) =>
      Object.freeze({
        name: names[i],
        parameter: Object.freeze({ kind: 'symbol' as const, symbol }),
        degree: generic[i],
        fakeDegree: fake[i] ?? ZERO,
        a: generic[i].valuation,
        A: generic[i].degree,
        frobeniusEigenvalue: symbolEigenvalue(symbol.defect),
      }),
    ),
  );
  const harishChandraSeries = Object.freeze(series);
  const almostHarishChandraSeries = Object.freeze(
    series.map((s) => Object.freeze({ ...s, parameterExponents: Object.freeze([] as number[]) })),
  );
  const result = Object.freeze({
    characters,
    harishChandraSeries,
    almostHarishChandraSeries,
    families,
  });
  cache.set(rank, result);

  return result;
}

/** Rank-general split B/C characters from symbols, hook fake degrees and family Fourier blocks. */
export class ClassicalBCCharacterProvider
  implements UnipotentCharacterProvider<SymbolCharacterParameter>
{
  readonly characters: readonly UnipotentCharacter<SymbolCharacterParameter>[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];

  /** Map cuspidal Levi indices to the caller's simple roots, preserving the C2 orientation. */
  constructor(group: RootDatum) {
    const data = characterData(group.semisimpleRank);
    this.characters = data.characters;
    this.harishChandraSeries = mapSeriesLevi(data.harishChandraSeries, group);
    this.almostHarishChandraSeries = mapSeriesLevi(data.almostHarishChandraSeries, group);
    this.families = data.families;
    Object.freeze(this);
  }
}

/** Select split B/C character metadata; central Frobenius actions retain the same symbols. */
export function classicalBCCharacterProvider(
  group: RootDatum,
  coset?: RootDatumCoset,
): UnipotentCharacterProvider<SymbolCharacterParameter> {
  if (coset !== undefined && !group.components[0].indices.every((i) => coset.phi[i] === i)) {
    throw new RangeError('B/C character metadata requires the split diagram action');
  }

  return new ClassicalBCCharacterProvider(group);
}
