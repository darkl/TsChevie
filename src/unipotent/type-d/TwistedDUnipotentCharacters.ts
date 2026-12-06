// Order-two D characters follow MIT Chevie.jl Uch.jl, Symbols.jl,
// Families.jl and tbl/weyl2d.jl.
// (C) Frank Luebeck 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ZERO, type LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../../algebra/Matrix.js';
import { cartanmat } from '../../coxeter/CartanFamilies.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import { bipartitions } from '../classical/characters/ClassicalSymbols.js';
import {
  fourierFamilyDegrees,
  mapSeriesLevi,
  symbolEigenvalue,
  symbolFamilyLabel,
  twistedEvenSignedFakeDegrees,
} from '../classical/characters/ClassicalCharacterData.js';
import { partitionName } from '../classical/characters/PartitionNames.js';
import { twistedDCharacterBasis } from './TwistedDSymbols.js';
import type {
  SymbolCharacterParameter,
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from '../UnipotentCharacterTypes.js';

const cache = new Map<number, UnipotentCharacterProvider<SymbolCharacterParameter>>();

// The source uses TeX subscripts for cuspidal labels, even in plain records.
function subscript(rank: number): string {
  if (rank >= 10) {
    return `{${rank}}`;
  }

  return String(rank);
}

function relativeCartan(rank: number) {
  if (rank <= 1) {
    return freezeMatrix(cartanmat('A', rank));
  }

  return freezeMatrix(cartanmat('B', rank));
}

function characterData(rank: number): UnipotentCharacterProvider<SymbolCharacterParameter> {
  const prior = cache.get(rank);

  if (prior !== undefined) {
    return prior;
  }

  const basis = twistedDCharacterBasis(rank);
  const fake = Array<LaurentPolynomial>(basis.symbols.length).fill(ZERO);
  const principalFake = twistedEvenSignedFakeDegrees(rank);

  // Preferred extensions belong to the principal almost series. Those slots
  // differ from the actual principal series, already at rank four.
  for (const [i, index] of basis.almostSeries[0].entries()) {
    fake[index] = principalFake[i];
  }

  const families: readonly UnipotentCharacterFamily[] = Object.freeze(
    basis.families.map((family) => {
      const members = family.characterIndices;
      let labels: readonly string[] = [''];

      if (members.length > 1) {
        labels = members.map((i) => {
          const lower = new Set(basis.symbols[i].rows[1]);
          const selected = family.singles.filter((x, j) => lower.has(x) !== (j > 0 && j % 2 === 0));

          return symbolFamilyLabel(family.singles, selected);
        });
      }

      const special = labels.findIndex((label) => [...label].every((x) => x === '+' || x === ','));

      if (special < 0) {
        throw new Error('A twisted D Fourier family has no special character');
      }

      return Object.freeze({
        name: partitionName(family.entries),
        characterIndices: members,
        labels: Object.freeze(labels),
        fourier: family.fourier,
        specialCharacter: members[special],
        cospecialCharacter: members[special],
      });
    }),
  );
  const degrees = fourierFamilyDegrees(families, fake, basis.symbols.length);
  const names = Array<string>(basis.symbols.length);
  const actualSeries: UnipotentHarishChandraSeries[] = [];
  let offset = 0;

  // Actual defect d=2 mod 4 induces from cuspidal rank d^2/4. Unlike
  // the almost series, every normalized actual Frobenius phase is +1.
  for (let defect = 2; BigInt(defect) ** 2n / 4n <= BigInt(rank); defect += 4) {
    const base = (defect * defect) / 4;
    const relativeRank = rank - base;
    const pairs = bipartitions(relativeRank);
    const indices = pairs.map((_, i) => offset + i);
    let cuspidalName = `{}^2D_${subscript(base)}`;
    let levi = Array.from({ length: base }, (_, i) => i);

    if (relativeRank === 1) {
      indices.reverse();
    }

    if (defect === 2) {
      cuspidalName = 'Id';
      levi = [];
    }

    for (const [i, index] of indices.entries()) {
      let relative = pairs[i].map(partitionName).join('.');

      if (relativeRank === 1) {
        if (i === 0) {
          relative = '11';
        } else {
          relative = '2';
        }
      }

      if (defect === 2) {
        names[index] = relative;
      } else if (relativeRank === 0) {
        names[index] = `^2D${base}`;
      } else {
        names[index] = `^2D${base}:` + relative;
      }
    }

    actualSeries.push(
      Object.freeze({
        relativeRank,
        relativeCartan: relativeCartan(relativeRank),
        levi: Object.freeze(levi),
        characterIndices: Object.freeze(indices),
        parameterExponents: Object.freeze([
          defect,
          ...Array<number>(Math.max(0, relativeRank - 1)).fill(1),
        ]),
        cuspidalName,
        frobeniusEigenvalue: symbolEigenvalue(0),
      }),
    );
    offset += pairs.length;
  }

  const almostSeries: UnipotentHarishChandraSeries[] = [];

  // Almost defects are multiples of four. Only the defect-zero relative
  // group is twisted D; later relative groups are split B (A at rank 0/1).
  for (const [seriesIndex, indices] of basis.almostSeries.entries()) {
    const defect = 4 * seriesIndex;
    const base = (defect * defect) / 4;
    const relativeRank = rank - base;
    const common = {
      relativeRank,
      levi: Object.freeze(Array.from({ length: base }, (_, i) => i)),
      characterIndices: indices,
      parameterExponents: Object.freeze([] as number[]),
      frobeniusEigenvalue: symbolEigenvalue(defect),
    };

    if (defect === 0) {
      almostSeries.push(
        Object.freeze({
          ...common,
          relativeCartan: freezeMatrix(cartanmat('D', rank)),
          relativeFrobenius: Object.freeze([
            1,
            0,
            ...Array.from({ length: rank - 2 }, (_, i) => i + 2),
          ]),
          cuspidalName: 'Id',
        }),
      );
    } else {
      almostSeries.push(
        Object.freeze({
          ...common,
          relativeCartan: relativeCartan(relativeRank),
          cuspidalName: `D_${subscript(base)}`,
        }),
      );
    }
  }

  const characters: readonly UnipotentCharacter<SymbolCharacterParameter>[] = Object.freeze(
    basis.symbols.map((symbol, i) =>
      Object.freeze({
        name: names[i],
        parameter: Object.freeze({ kind: 'symbol' as const, symbol }),
        degree: degrees[i],
        fakeDegree: fake[i],
        a: degrees[i].valuation,
        A: degrees[i].degree,
        frobeniusEigenvalue: symbolEigenvalue(0),
      }),
    ),
  );
  const result = Object.freeze({
    characters,
    harishChandraSeries: Object.freeze(actualSeries),
    almostHarishChandraSeries: Object.freeze(almostSeries),
    families,
  });
  cache.set(rank, result);

  return result;
}

/** Standalone order-two D characters from sparse symbol families and preferred hook fake degrees. */
export class TwistedDUnipotentCharacterProvider
  implements UnipotentCharacterProvider<SymbolCharacterParameter>
{
  readonly characters: readonly UnipotentCharacter<SymbolCharacterParameter>[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];

  /** Map canonical cuspidal Levis to the caller's roots, including conjugate D4 involutions. */
  constructor(group: RootDatum, rootIndices: readonly number[]) {
    const data = characterData(group.semisimpleRank);
    this.characters = data.characters;
    this.harishChandraSeries = mapSeriesLevi(data.harishChandraSeries, group, rootIndices);
    this.almostHarishChandraSeries = mapSeriesLevi(
      data.almostHarishChandraSeries,
      group,
      rootIndices,
    );
    this.families = data.families;
    Object.freeze(this);
  }
}
