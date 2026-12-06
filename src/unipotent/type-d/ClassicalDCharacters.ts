// Split D characters follow MIT Chevie.jl Uch.jl, Symbols.jl,
// Families.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { isD2RootSystem } from './so4/SO4Datum.js';
import { ZERO } from '../../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../../algebra/Matrix.js';
import { cartanmat } from '../../coxeter/CartanFamilies.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import {
  bipartitions,
  evenSignedParameters,
  typeDSymbols,
} from '../classical/characters/ClassicalSymbols.js';
import {
  evenSignedFakeDegrees,
  mapSeriesLevi,
  symbolEigenvalue,
  symbolFamilyDegrees,
} from '../classical/characters/ClassicalCharacterData.js';
import { TrialityUnipotentCharacterProvider } from './triality/TrialityUnipotentCharacters.js';
import { TwistedDUnipotentCharacterProvider } from './TwistedDUnipotentCharacters.js';
import { partitionName } from '../classical/characters/PartitionNames.js';
import type {
  SymbolCharacterParameter,
  HarishChandraCharacterParameter,
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from '../UnipotentCharacterTypes.js';

const cache = new Map<number, UnipotentCharacterProvider<SymbolCharacterParameter>>();

function characterData(rank: number): UnipotentCharacterProvider<SymbolCharacterParameter> {
  const prior = cache.get(rank);

  if (prior !== undefined) {
    return prior;
  }

  const principal = evenSignedParameters(rank).characters;
  const symbols = typeDSymbols(rank);
  const fake = evenSignedFakeDegrees(rank);
  const { degrees, families } = symbolFamilyDegrees(symbols, fake);
  const names = principal.map((p) => {
    if (p.degeneracy !== undefined) {
      let suffix = '+';

      if (p.degeneracy === 1) {
        suffix = '-';
      }

      return partitionName(p.partitions[0]) + suffix;
    }

    return p.partitions.map(partitionName).join('.');
  });
  const series: UnipotentHarishChandraSeries[] = [
    Object.freeze({
      relativeRank: rank,
      relativeCartan: freezeMatrix(cartanmat('D', rank)),
      levi: Object.freeze([] as number[]),
      characterIndices: Object.freeze(principal.map((_, i) => i)),
      parameterExponents: Object.freeze(Array<number>(rank).fill(1)),
      cuspidalName: 'Id',
      frobeniusEigenvalue: symbolEigenvalue(0),
    }),
  ];
  let offset = principal.length;

  // Defect d=4k induces from the cuspidal D_(d^2/4) Levi. All remaining
  // parameters are bipartitions for the relative B_(rank-d^2/4) series.
  for (let defect = 4; BigInt(defect) ** 2n / 4n <= BigInt(rank); defect += 4) {
    const base = (defect * defect) / 4;
    const relativeRank = rank - base;
    const pairs = bipartitions(relativeRank);
    const indices = pairs.map((_, i) => offset + i);

    if (relativeRank === 1) {
      indices.reverse();
    }

    let type: 'A' | 'B' = 'B';

    if (relativeRank <= 1) {
      type = 'A';
    }

    let subscript = String(base);

    if (base >= 10) {
      subscript = `{${subscript}}`;
    }

    for (const [i, index] of indices.entries()) {
      let relative = pairs[i].map(partitionName).join('.');

      if (relativeRank === 0) {
        names[index] = `D${base}`;
      } else {
        if (relativeRank === 1) {
          if (i === 0) {
            relative = '11';
          } else {
            relative = '2';
          }
        }

        names[index] = `D${base}:` + relative;
      }
    }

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
        cuspidalName: `D_${subscript}`,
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
        degree: degrees[i],
        fakeDegree: fake[i] ?? ZERO,
        a: degrees[i].valuation,
        A: degrees[i].degree,
        frobeniusEigenvalue: symbolEigenvalue(symbol.defect),
      }),
    ),
  );
  const result = Object.freeze({
    characters,
    harishChandraSeries: Object.freeze(series),
    almostHarishChandraSeries: Object.freeze(
      series.map((s) => Object.freeze({ ...s, parameterExponents: Object.freeze([] as number[]) })),
    ),
    families,
  });
  cache.set(rank, result);

  return result;
}

/** Split D character metadata from periodic symbols and exact family Fourier blocks. */
export class ClassicalDCharacterProvider
  implements UnipotentCharacterProvider<SymbolCharacterParameter>
{
  readonly characters: readonly UnipotentCharacter<SymbolCharacterParameter>[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];

  /** Retain canonical characters while transporting cuspidal Levi indices to the input roots. */
  constructor(group: RootDatum) {
    const data = characterData(group.semisimpleRank);
    this.characters = data.characters;
    this.harishChandraSeries = mapSeriesLevi(data.harishChandraSeries, group);
    this.almostHarishChandraSeries = mapSeriesLevi(data.almostHarishChandraSeries, group);
    this.families = data.families;
    Object.freeze(this);
  }
}

/** Canonical paired D frames, including both D2 root components and the conjugate D4 arm actions. */
export function classicalDGraphFrames(group: RootDatum): readonly (readonly number[])[] {
  if (isD2RootSystem(group)) {
    return Object.freeze([
      Object.freeze(group.components.flatMap((component) => [...component.indices])),
    ]);
  }

  const indices = group.components[0].indices;
  const orders = [indices];

  if (indices.length === 4) {
    orders.push([indices[0], indices[3], indices[2], indices[1]]);
    orders.push([indices[1], indices[3], indices[2], indices[0]]);
  }

  return orders;
}

/**
 * Select split, order-two and triality D characters across central isogenies. Diagram
 * numbering is transported once; the public record retains the full ambient
 * Frobenius, including its independent action on the central torus.
 */
export function classicalDCharacterProvider(
  group: RootDatum,
  coset?: RootDatumCoset,
): UnipotentCharacterProvider<SymbolCharacterParameter | HarishChandraCharacterParameter> {
  const indices = group.components[0].indices;

  if (coset === undefined || indices.every((root) => coset.phi[root] === root)) {
    return new ClassicalDCharacterProvider(group);
  }

  // D4 arm frames normalize its involutions and both triality orientations.
  // Retain the chosen frame to transport the cuspidal Levi to the input roots.
  for (const order of classicalDGraphFrames(group)) {
    if (
      coset.phi[order[0]] === order[1] &&
      coset.phi[order[1]] === order[0] &&
      order.slice(2).every((root) => coset.phi[root] === root)
    ) {
      return new TwistedDUnipotentCharacterProvider(group, order);
    }

    if (
      order.length === 4 &&
      coset.phi[order[0]] === order[1] &&
      coset.phi[order[1]] === order[3] &&
      coset.phi[order[3]] === order[0] &&
      coset.phi[order[2]] === order[2]
    ) {
      return new TrialityUnipotentCharacterProvider(group, order);
    }
  }

  throw new RangeError(
    'D character metadata supports split, order-two and triality diagram actions',
  );
}
