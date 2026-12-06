// Classical character degrees and families follow MIT Chevie.jl Symbols.jl,
// Families.jl, tbl/weylbc.jl, tbl/weyld.jl and tbl/weyl2d.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, ZERO, q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import {
  bipartitions,
  classicalFourier,
  evenSignedParameters,
  symbolFamilyData,
} from './ClassicalSymbols.js';
import type { ClassicalSymbol } from './ClassicalSymbols.js';
import { twistedDCharacterParameters } from '../../type-d/TwistedDCharacters.js';
import { polynomialCombination } from '../../green/GreenKernel.js';
import { partitionName } from './PartitionNames.js';
import { partitionStatistic } from './SymmetricCharacters.js';
import { typeAHookProduct } from '../../type-a/TypeADegrees.js';
import type {
  RootOfUnity,
  UnipotentCharacterFamily,
  UnipotentHarishChandraSeries,
} from '../../UnipotentCharacterTypes.js';

const signedFakeCache = new Map<number, readonly LaurentPolynomial[]>();

/** Normalized split classical Frobenius phase (-1)^floor((defect+1)/4). */
export function symbolEigenvalue(defect: number): RootOfUnity {
  if (((BigInt(defect) + 1n) / 4n) % 2n === 0n) {
    return Object.freeze({ order: 1, exponent: 0 });
  }

  return Object.freeze({ order: 2, exponent: 1 });
}

/**
 * G(2,1,n) coinvariant fake degrees in bipartition order. Double both partition
 * statistics, add the negative-color size and use hook factors in q^2.
 * Every division is exact over Z[q]; construction uses no Weyl character table.
 */
export function signedFakeDegrees(rank: number): readonly LaurentPolynomial[] {
  const prior = signedFakeCache.get(rank);

  if (prior !== undefined) {
    return prior;
  }

  let numerator = ONE;

  for (let i = 1; i <= rank; i++) {
    numerator = numerator.mul(q.pow(2 * i).sub(1));
  }

  const result = Object.freeze(
    bipartitions(rank).map((pair) => {
      const shift =
        2 * (partitionStatistic(pair[0]) + partitionStatistic(pair[1])) +
        pair[1].reduce((s, x) => s + x, 0);
      const denominator = typeAHookProduct(pair[0], 2).mul(typeAHookProduct(pair[1], 2));

      return numerator.divExact(denominator).mul(q.pow(shift));
    }),
  );
  signedFakeCache.set(rank, result);

  return result;
}

// Pair keys and fake degrees must use the same bipartition enumeration in
// both split and twisted restrictions; their sum/difference formulas stay separate.
function signedFakeDegreesByPair(rank: number): ReadonlyMap<string, LaurentPolynomial> {
  const fake = signedFakeDegrees(rank);

  return new Map<string, LaurentPolynomial>(
    bipartitions(rank).map((pair, i) => [JSON.stringify(pair), fake[i]]),
  );
}

/**
 * W(D_n) fake degrees from restriction of signed bipartitions. The restricted
 * B_n coinvariant algebra is (1+q^n) times the D_n algebra. Unequal pairs add
 * the two B_n fake degrees; each degenerate constituent uses one copy before
 * division by 1+q^n. The two constituent indices remain separate.
 */
export function evenSignedFakeDegrees(rank: number): readonly LaurentPolynomial[] {
  const parameters = evenSignedParameters(rank).characters;
  const byPair = signedFakeDegreesByPair(rank);
  const divisor = ONE.add(q.pow(rank));

  return Object.freeze(
    parameters.map((parameter) => {
      const pair = parameter.partitions;
      let numerator = byPair.get(JSON.stringify(pair))!;

      if (parameter.degeneracy === undefined) {
        numerator = numerator.add(byPair.get(JSON.stringify([pair[1], pair[0]]))!);
      }

      return numerator.divExact(divisor);
    }),
  );
}

/**
 * Preferred-extension fake degrees on the nontrivial D_n coset. The signed
 * coinvariant restriction has factor 1-q^n on this coset, so subtract the
 * swapped-bipartition fake degree and divide exactly in Z[q]. These signed
 * polynomials follow twistedDCharacterParameters, without a Weyl table.
 */
export function twistedEvenSignedFakeDegrees(rank: number): readonly LaurentPolynomial[] {
  const byPair = signedFakeDegreesByPair(rank);
  const divisor = ONE.sub(q.pow(rank));

  return Object.freeze(
    twistedDCharacterParameters(rank).map((pair) =>
      byPair
        .get(JSON.stringify(pair))!
        .sub(byPair.get(JSON.stringify([pair[1], pair[0]]))!)
        .divExact(divisor),
    ),
  );
}

/**
 * Lusztig sign coordinates from increasing single entries and a selected subset.
 * Tail parities give the two sign words; the subset is supplied by the family's
 * split or twisted convention, while this coordinate conversion is shared.
 */
export function symbolFamilyLabel(
  singles: readonly number[],
  selectedSingles: readonly number[],
): string {
  const v = singles.map((z) => selectedSingles.filter((x) => x >= z).length % 2);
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

/** Exact generic degrees and Fourier blocks for a normalized symbol list. */
export interface SymbolFamilyDegrees {
  readonly degrees: readonly ValuePolynomial[];
  readonly families: readonly UnipotentCharacterFamily[];
}

/**
 * Assemble classical similarity families and apply D=S^T f to their exact fake
 * degrees. Periodic D constituents have distinct family keys and singleton blocks.
 * Blocks follow first global character index; their local member order is preserved.
 */
export function symbolFamilyDegrees(
  symbols: readonly ClassicalSymbol[],
  fake: readonly LaurentPolynomial[],
): SymbolFamilyDegrees {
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

  // Each family is a small independent Fourier block. Principal fake degrees
  // occupy the initial character segment; the remaining fake degrees are zero.
  const families: readonly UnipotentCharacterFamily[] = Object.freeze(
    [...groups.values()].map((members) => {
      const fourier = classicalFourier(members.map((i) => symbols[i]));
      let labels: readonly string[] = [''];

      if (members.length > 1) {
        labels = members.map((i) =>
          symbolFamilyLabel(parameters[i].singles, parameters[i].selectedSingles),
        );
      }

      const special = labels.findIndex((label) => [...label].every((x) => x === '+' || x === ','));

      if (special < 0) {
        throw new Error('A classical Fourier family has no special character');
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

  return Object.freeze({ degrees: fourierFamilyDegrees(families, fake, symbols.length), families });
}

/**
 * Apply D=S^T f to family blocks in their literal row/column order. Fake-degree
 * slots use the almost basis; omitted nonprincipal slots are zero. Keeping the
 * transpose explicit also handles the nonsymmetric order-two D families.
 */
export function fourierFamilyDegrees(
  families: readonly UnipotentCharacterFamily[],
  fake: readonly LaurentPolynomial[],
  characterCount: number,
): readonly ValuePolynomial[] {
  const degrees = Array<ValuePolynomial>(characterCount).fill(ZERO);

  for (const family of families) {
    const members = family.characterIndices;

    for (const [j, globalColumn] of members.entries()) {
      degrees[globalColumn] = polynomialCombination(
        members.flatMap((globalRow, i) => {
          if (globalRow >= fake.length) {
            return [];
          }

          return [[fake[globalRow], family.fourier[i][j]] as const];
        }),
      );
    }
  }

  return Object.freeze(degrees);
}

/**
 * Map canonical cuspidal Levi indices to the caller's simple-root numbering.
 * An explicit root order transports a conjugate diagram action, such as a D4
 * arm involution; the default uses the component's canonical root order.
 */
export function mapSeriesLevi(
  series: readonly UnipotentHarishChandraSeries[],
  group: RootDatum,
  indices: readonly number[] = group.components[0].indices,
): readonly UnipotentHarishChandraSeries[] {
  return Object.freeze(
    series.map((s) => Object.freeze({ ...s, levi: Object.freeze(s.levi.map((i) => indices[i])) })),
  );
}
