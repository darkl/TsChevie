import { bipartitions, type Bipartition } from './ClassicalSymbols.js';
import { littlewoodRichardson, schurProduct } from './LittlewoodRichardson.js';
import { signedCharacter } from './SignedCharacters.js';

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

      const positive = schurProduct([relative[0], pair[0]]);
      const negative = schurProduct([relative[1], pair[1]]);

      for (const [left, a] of positive) {
        for (const [right, b] of negative) {
          const target = `${left}|${right}`;
          result.set(target, (result.get(target) ?? 0n) + coefficient * a * b);
        }
      }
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
