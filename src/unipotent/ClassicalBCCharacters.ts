// MIT Chevie.jl Uch.jl, Symbols.jl, Families.jl and tbl/weylbc.jl conventions.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, ZERO, q, type LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../algebra/Matrix.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import {
  bipartitions,
  classicalSymbols,
  classicalFourier,
  symbolFamilyData,
} from './ClassicalSymbols.js';
import type { Bipartition, SymbolFamilyData } from './ClassicalSymbols.js';
import { partitionName } from './PartitionNames.js';
import { partitionStatistic } from './SymmetricCharacters.js';
import { typeAHookProduct } from './TypeADegrees.js';
import { polynomialCombination } from './GreenKernel.js';
import type {
  RootOfUnity,
  SymbolCharacterParameter,
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from './UnipotentCharacterTypes.js';

const cache = new Map<number, UnipotentCharacterProvider<SymbolCharacterParameter>>();

function eigenvalue(defect: number): RootOfUnity {
  if (((BigInt(defect) + 1n) / 4n) % 2n === 0n) {
    return Object.freeze({ order: 1, exponent: 0 });
  }

  return Object.freeze({ order: 2, exponent: 1 });
}

// G(2,1,n) coinvariant degrees: double the two partition statistics,
// add the negative-color size, and use hook factors in q^2. No Weyl table is built.
function fakeDegree(pair: Bipartition, numerator: LaurentPolynomial): LaurentPolynomial {
  const shift =
    2 * (partitionStatistic(pair[0]) + partitionStatistic(pair[1])) +
    pair[1].reduce((s, x) => s + x, 0);
  const denominator = typeAHookProduct(pair[0], 2).mul(typeAHookProduct(pair[1], 2));

  return numerator.divExact(denominator).mul(q.pow(shift));
}

// Tail parities of M-sharp give Lusztig's symplectic coordinates: even
// positions are the first sign word, and adjacent differences of odd
// positions give the second. A final zero completes the odd-single boundary.
function familyLabel(data: SymbolFamilyData): string {
  const v = data.singles.map((z) => data.selectedSingles.filter((x) => x >= z).length % 2);
  const odd = v.length % 2;
  const first = v.filter((_, i) => i % 2 === 1);
  const second = v.filter((_, i) => i > 0 && i % 2 === 0);

  if (odd === 1) {
    first.push(0);
  }

  const differences = second.map((_, i) => (first[i] + first[i + 1]) % 2);
  const signs = (bits: readonly number[]): string =>
    bits
      .map((x) => {
        if (x === 0) {
          return '+';
        }

        return '-';
      })
      .join('');

  return signs(second) + ',' + signs(differences);
}

function characterData(rank: number): UnipotentCharacterProvider<SymbolCharacterParameter> {
  const cached = cache.get(rank);

  if (cached !== undefined) {
    return cached;
  }

  const symbols = classicalSymbols(rank);
  let numerator = ONE;

  for (let i = 1; i <= rank; i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }

  const fake = bipartitions(rank).map((pair) => fakeDegree(pair, numerator));
  const generic: ValuePolynomial[] = Array<ValuePolynomial>(symbols.length).fill(ZERO);
  const names = Array<string>(symbols.length);
  const groups = new Map<string, number[]>();
  const parameters = symbols.map(symbolFamilyData);

  for (const [i, data] of parameters.entries()) {
    const members = groups.get(data.key);

    if (members === undefined) {
      groups.set(data.key, [i]);
    } else {
      members.push(i);
    }
  }

  // Each family is a small independent Fourier block. The principal fake
  // degrees occupy defect one; all other almost-character fake degrees are zero.
  const families: readonly UnipotentCharacterFamily[] = Object.freeze(
    [...groups.values()].map((members) => {
      const fourier = classicalFourier(members.map((i) => symbols[i]));
      let labels: readonly string[] = [''];

      if (members.length > 1) {
        labels = members.map((i) => familyLabel(parameters[i]));
      }

      const special = labels.findIndex((label) => [...label].every((x) => x === '+' || x === ','));

      if (special < 0) {
        throw new Error('A classical Fourier family has no special character');
      }

      for (let j = 0; j < members.length; j++) {
        generic[members[j]] = polynomialCombination(
          members.flatMap((global, i) => {
            if (global >= fake.length) {
              return [];
            }

            return [[fake[global], fourier[i][j]] as const];
          }),
        );
      }

      return Object.freeze({
        name: partitionName(parameters[members[0]].entries),
        characterIndices: Object.freeze(members),
        labels: Object.freeze(labels),
        fourier,
        specialCharacter: members[special],
        cospecialCharacter: members[special],
      });
    }),
  );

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
        frobeniusEigenvalue: eigenvalue(defect),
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
        frobeniusEigenvalue: eigenvalue(symbol.defect),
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
    const indices = group.components[0].indices;
    this.characters = data.characters;
    this.harishChandraSeries = Object.freeze(
      data.harishChandraSeries.map((s) =>
        Object.freeze({ ...s, levi: Object.freeze(s.levi.map((i) => indices[i])) }),
      ),
    );
    this.almostHarishChandraSeries = Object.freeze(
      data.almostHarishChandraSeries.map((s) =>
        Object.freeze({ ...s, levi: Object.freeze(s.levi.map((i) => indices[i])) }),
      ),
    );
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
