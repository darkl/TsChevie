import { bipartitions, type Bipartition } from '../../classical/characters/ClassicalSymbols.js';
import { littlewoodRichardson, schurProduct } from './LittlewoodRichardson.js';
import { adamsSchur } from './SchurAdams.js';
import { signedCharacter } from '../../classical/characters/SignedCharacters.js';

const cache = new Map<string, ReadonlyMap<string, bigint>>();

/** Stable two-alphabet Schur key; empty partitions retain their side of the separator. */
export function bipartitionKey(pair: Bipartition): string {
  return pair.map((p) => p.join(',')).join('|');
}

function partitionKey(key: string): readonly number[] {
  if (key.length === 0) {
    return [];
  }

  return key.split(',').map(Number);
}

/**
 * Induce B_r x S_m1 x ... to B_(r+sum m_i) in its bipartition basis.
 * The wreath-product characteristic map sends a symmetric-group Schur factor
 * s_lambda to s_lambda(x+y) = sum c^lambda_(mu,nu) s_mu(x)s_nu(y).
 * Multiply this coproduct by the initial two-alphabet Schur function, using
 * the shared exact Littlewood-Richardson rule. The same calculation applies
 * in every classical Harish-Chandra series after its cuspidal rank is removed.
 */
export function signedLeviSchurProduct(
  relative: Bipartition,
  factors: readonly (readonly number[])[],
): ReadonlyMap<string, bigint> {
  const key = `${bipartitionKey(relative)}//${factors.map((p) => p.join(',')).join(';')}`;
  const previous = cache.get(key);

  if (previous !== undefined) {
    return previous;
  }

  const result = new Map<string, bigint>();

  for (const [partition, multiplicity] of schurProduct(factors)) {
    const parts = partitionKey(partition);
    const size = parts.reduce((sum, part) => sum + part, 0);

    for (const pair of bipartitions(size)) {
      const coefficient = multiplicity * littlewoodRichardson(parts, pair[0], pair[1]);

      if (coefficient === 0n) {
        continue;
      }

      addPairProduct(result, relative, pair, coefficient);
    }
  }

  cache.set(key, result);
  return result;
}

/**
 * Transport a B2 irreducible under exchange of its two simple generators.
 * Dimension and the two reflection traces distinguish all five irreducibles;
 * matching these exact characters implements the diagram isomorphism without
 * a table of exceptional symbol permutations.
 */
export function exchangeB2Generators(pair: Bipartition): Bipartition {
  const identity: Bipartition = [[1, 1], []];
  const first: Bipartition = [[1], [1]];
  const second: Bipartition = [[2], []];
  const dimension = signedCharacter(pair, identity);
  const matches = bipartitions(2).filter(
    (candidate) =>
      signedCharacter(candidate, identity) === dimension &&
      signedCharacter(candidate, first) === signedCharacter(pair, second) &&
      signedCharacter(candidate, second) === signedCharacter(pair, first),
  );

  if (matches.length !== 1) {
    throw new Error('B2 generator exchange must determine one irreducible character');
  }

  return matches[0];
}

/** One signed GL block cycle in the two-alphabet characteristic map. */
export interface SignedLeviSchurFactor {
  readonly parts: readonly number[];
  readonly extensionDegree: number;
  readonly negative: boolean;
}

function addPairProduct(
  result: Map<string, bigint>,
  left: Bipartition,
  right: Bipartition,
  coefficient: bigint,
): void {
  for (const [positive, a] of schurProduct([left[0], right[0]])) {
    for (const [negative, b] of schurProduct([left[1], right[1]])) {
      const key = `${positive}|${negative}`;
      const value = (result.get(key) ?? 0n) + coefficient * a * b;

      if (value === 0n) {
        result.delete(key);
      } else {
        result.set(key, value);
      }
    }
  }
}

const rationalCache = new Map<string, ReadonlyMap<string, bigint>>();

/**
 * Rational signed-Weyl induction in the Schur basis. A length-d block cycle
 * of sign epsilon sends p_k to p_(dk)(x) + epsilon^k p_(dk)(y).
 * Expand s_lambda(x+epsilon*y) by Littlewood-Richardson, then apply psi_d
 * to each alphabet. The sign is taken before Adams substitution, so negative
 * even cycles retain their sign. All intermediate multiplicities are integers.
 */
export function rationalSignedLeviSchurProduct(
  relative: Bipartition,
  factors: readonly SignedLeviSchurFactor[],
): ReadonlyMap<string, bigint> {
  if (factors.every((f) => f.extensionDegree === 1 && !f.negative)) {
    return signedLeviSchurProduct(
      relative,
      factors.map((f) => f.parts),
    );
  }

  const key = `${bipartitionKey(relative)}//${JSON.stringify(factors)}`;
  const previous = rationalCache.get(key);

  if (previous !== undefined) {
    return previous;
  }

  let terms = new Map<string, bigint>([[bipartitionKey(relative), 1n]]);

  for (const factor of factors) {
    const contribution = new Map<string, bigint>();
    const size = factor.parts.reduce((sum, part) => sum + part, 0);

    for (const pair of bipartitions(size)) {
      let coefficient = littlewoodRichardson(factor.parts, pair[0], pair[1]);

      if (factor.negative && pair[1].reduce((sum, part) => sum + part, 0) % 2 !== 0) {
        coefficient = -coefficient;
      }

      if (coefficient === 0n) {
        continue;
      }

      for (const [left, a] of adamsSchur(pair[0], factor.extensionDegree)) {
        for (const [right, b] of adamsSchur(pair[1], factor.extensionDegree)) {
          const target = `${left}|${right}`;
          contribution.set(target, (contribution.get(target) ?? 0n) + coefficient * a * b);
        }
      }
    }

    const next = new Map<string, bigint>();

    for (const [left, a] of terms) {
      const initial = left.split('|').map(partitionKey);

      for (const [right, b] of contribution) {
        const pair = right.split('|').map(partitionKey);
        addPairProduct(next, [initial[0], initial[1]], [pair[0], pair[1]], a * b);
      }
    }

    terms = next;
  }

  rationalCache.set(key, terms);
  return terms;
}
