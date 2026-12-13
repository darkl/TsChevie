import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { Rational } from '../../../../algebra/Rational.js';
import { q, ONE } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { signedCycleImage } from '../../../levi/lusztig/ClassicalDRationalLevi.js';
import { lusztigInduction } from '../../../levi/lusztig/Lusztig.js';
import { evenSignedClassWord, evenSignedImageWord } from '../../../type-d/EvenSignedWords.js';
import {
  type ClassicalSymbol,
  symbolFamilyData,
  evenSignedParameters,
  bipartitions,
  type EvenSignedParameter,
} from '../../../classical/characters/ClassicalSymbols.js';
import { partitionCentralizer } from '../../../classical/characters/SymmetricCharacters.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type {
  OrthogonalCharacterPower,
  SymplecticOrthogonalCharacter,
} from '../even-symplectic/EvenCharacterTypes.js';
import type { EvenCharacterExpansion } from '../even-symplectic/EvenCharacterExpansion.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';

/** In the full dual centralizer, the −1 space has rational Weyl coset D or B minus D. */
function classes(rank: number, twisted: boolean): readonly EvenSignedParameter[] {
  if (!twisted) {
    return evenSignedParameters(rank).classes;
  }
  return bipartitions(rank)
    .filter(([, minus]) => minus.length % 2 === 1)
    .map((partitions) => ({ partitions }));
}

/** A pure positive permutation has fork index 1. In the twisted form remove the outer sign from wF. */
function word(c: EvenSignedParameter, twisted: boolean): readonly number[] {
  if (!twisted) {
    return evenSignedClassWord(c);
  }
  const image = signedCycleImage(c.partitions).map((v) => (Math.abs(v) === 1 ? -v : v));
  return evenSignedImageWord(image);
}

type OrthogonalExpansion = { readonly degree: ValuePolynomial } & (
  | { readonly kind: 'uniform'; readonly terms: readonly EvenCharacterExpansion[] }
  | { readonly kind: 'nonuniform'; readonly symbol: ClassicalSymbol }
);
const cache = new Map<string, OrthogonalExpansion>();

/**
 * A D symbol with at least four singles has columns of absolute defect four.
 * Its restriction needs the ordered Sp pair. For the remaining labels
 * certify the full projection norm before using rational tori alone.
 */
export function orthogonalExpansion(input: SymplecticOrthogonalCharacter): OrthogonalExpansion {
  const { rank, sign, characterIndex } = input;
  const key = [rank, sign, characterIndex].join(':');
  const cached = cache.get(key);
  if (cached) {
    return cached;
  }
  const twisted = sign === -1;
  let model: RootDatum | RootDatumCoset;
  if (twisted) {
    model = rootdatum('so-', 2 * rank);
  } else {
    model = rootdatum('so', 2 * rank);
  }
  const row = unipotentCharacters(model).characters[characterIndex];
  if (!row) {
    throw new RangeError('Invalid even orthogonal unipotent character index');
  }
  if (
    row.parameter.kind === 'symbol' &&
    symbolFamilyData(row.parameter.symbol).singles.length >= 4
  ) {
    const result = {
      kind: 'nonuniform' as const,
      symbol: row.parameter.symbol,
      degree: row.degree,
    };
    cache.set(key, result);
    return result;
  }
  const terms: EvenCharacterExpansion[] = [];
  let norm = new Rational(0);
  for (const c of classes(rank, twisted)) {
    const scalar = lusztigInduction(model, [], word(c, twisted)).scalar[0][characterIndex];
    if (scalar === 0n) {
      continue;
    }
    const [plus, minus] = c.partitions;
    const centralizer =
      partitionCentralizer(plus) *
      partitionCentralizer(minus) *
      2n ** BigInt(plus.length + minus.length - Number(c.degeneracy === undefined));
    const coefficient = new Rational(scalar, centralizer);
    norm = norm.add(coefficient.mul(scalar));
    const cycles: EvenTorusCycle[] = [];
    for (const [index, parts] of c.partitions.entries()) {
      for (const length of parts) {
        cycles.push({
          length,
          sign: ([1, -1] as const)[index],
          relativeLength: length,
          factor: -1,
        });
      }
    }
    terms.push({ coefficient, cycles, reverseOrthogonalFrame: c.degeneracy === 0 });
  }
  if (!norm.equals(1)) {
    throw new RangeError('Nonuniform orthogonal character requires additional local traces');
  }
  const result = { kind: 'uniform' as const, terms, degree: row.degree };
  cache.set(key, result);
  return result;
}

/** Include the rational D tori after all freely marked GL/U cycles. */
export function withOrthogonalCycles(
  base: readonly EvenCharacterExpansion[],
  terms: readonly EvenCharacterExpansion[] | undefined,
  budget: number,
): readonly EvenCharacterExpansion[] {
  if (!terms) {
    return base;
  }
  if (terms.length * base.length > budget) {
    throw new RangeError('Character torus expansion exceeds maximumTerms');
  }
  return base.flatMap((a) =>
    terms.map((d) => ({
      coefficient: a.coefficient.mul(d.coefficient),
      cycles: [...a.cycles, ...d.cycles],
      reverseOrthogonalFrame: d.reverseOrthogonalFrame === true,
    })),
  );
}

/**
 * Transport the single GSpin lift across all tori of the chosen D coset.
 * For k negative cycles use (signOffset−k)/2 on mu, where signOffset
 * is 0 or 1. An odd frame change on an all-even positive class multiplies
 * the answer by the quadratic multiplier. Each cycle contributes its
 * fixed half exponent, including negative cycles with x^(q^d+1)=mu.
 */
export function orthogonalCharacterPhase(
  input: SymplecticOrthogonalCharacter,
  expansion: EvenCharacterExpansion,
  point: readonly SymbolicElement[],
  mu: SymbolicElement,
): readonly OrthogonalCharacterPower[] {
  let correction = Number(input.sign === -1);
  const powers: OrthogonalCharacterPower[] = [];
  for (const [i, cycle] of expansion.cycles.entries()) {
    if (cycle.factor !== -1) {
      continue;
    }
    if (cycle.sign === -1) {
      correction--;
    }
    powers.push({
      argument: point[i].expression,
      exponent: new RationalLaurentPolynomial(q.pow(cycle.length).sub(cycle.sign), 2),
    });
  }
  if (correction % 2 !== 0) {
    throw new Error('Inconsistent signed coset for the orthogonal character');
  }
  let exponent: ValuePolynomial = ONE.mul(correction / 2);
  if (expansion.reverseOrthogonalFrame) {
    exponent = new RationalLaurentPolynomial(q.sub(1).add(correction), 2);
  }
  if (!exponent.isZero) {
    powers.push({ argument: mu.expression, exponent });
  }
  return Object.freeze(
    powers
      .filter(({ argument }) => argument.kind !== 'constant' || argument.value !== 1)
      .map((power) => Object.freeze(power)),
  );
}

/** Preserve each fixed character power in the key independently of the free marks. */
export function phaseKey(powers: readonly OrthogonalCharacterPower[]): string {
  return JSON.stringify(
    powers.map(({ argument, exponent }) => [expressionKey(argument), exponent.toString()]).sort(),
  );
}
