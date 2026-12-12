import { comparePartitions } from '../../classical/characters/ClassicalSymbols.js';
import { integerPartitions } from '../../classical/characters/SymmetricCharacters.js';
import type { DecoratedTraceOrbit } from './TraceOrbits.js';

type PartitionedPrimary = Pick<DecoratedTraceOrbit, 'partition'>;

/** Dimension of the multiplicity space on a single eigenvalue. */
export function primaryBlockSize(primary: PartitionedPrimary): number {
  return primary.partition.reduce((sum, part) => sum + part, 0);
}

/** After the degree and any sign, order by multiplicity and then by Jordan parts. */
export function comparePrimaryPartitions(a: PartitionedPrimary, b: PartitionedPrimary): number {
  const difference = primaryBlockSize(a) - primaryBlockSize(b);
  if (difference !== 0) {
    return difference;
  }
  return comparePartitions(a.partition, b.partition);
}

/** Rank occupied by one non-self-dual primary block over the base field. */
export function primaryRank(primary: DecoratedTraceOrbit): number {
  return primary.degree * primaryBlockSize(primary);
}

/** Fixed degree, sign, size and lexicographic order; independent of parameter variable names. */
export function comparePrimary(a: DecoratedTraceOrbit, b: DecoratedTraceOrbit): number {
  if (a.degree !== b.degree) {
    return a.degree - b.degree;
  }
  if (a.sign !== b.sign) {
    return b.sign - a.sign;
  }
  return comparePrimaryPartitions(a, b);
}

/** Validate and snapshot distinct primary entries; repeated identical entries remain distinct. */
export function normalizedPrimary(
  input: readonly DecoratedTraceOrbit[],
): readonly DecoratedTraceOrbit[] {
  const supplied = input;
  if (!Array.isArray(supplied)) {
    throw new RangeError('Primary blocks must be an array');
  }
  return Object.freeze(
    input
      .map((block) => {
        const partition = block.partition;
        if (
          !Number.isSafeInteger(block.degree) ||
          block.degree < 1 ||
          (block.sign !== 1 && block.sign !== -1) ||
          !Array.isArray(partition) ||
          partition.length === 0 ||
          block.partition.some((part) => !Number.isSafeInteger(part) || part < 1)
        ) {
          throw new RangeError('A primary block requires degree, sign and a positive partition');
        }
        return Object.freeze({
          degree: block.degree,
          sign: block.sign,
          partition: Object.freeze([...block.partition].sort((a, b) => b - a)),
        });
      })
      .sort(comparePrimary),
  );
}

/**
 * Enumerate nondecreasing primary multisets. Candidates are produced only as
 * visited, so requesting a prefix never constructs every partition at the rank.
 * Equal entries can repeat: they refer to distinct trace polynomials. Their
 * finite supply is handled by the exact falling-factorial multiplicity.
 * Bound the multiplicity by one for the regular locus, so nonregular
 * partitions are never generated and filtered after enumeration.
 */
export function* primaryProfiles(
  remaining: number,
  scope: 'regular' | 'semisimple' | 'all' = 'all',
  minimum?: DecoratedTraceOrbit,
): Generator<readonly DecoratedTraceOrbit[], void, undefined> {
  if (remaining === 0) {
    yield Object.freeze([]);
    return;
  }
  let maximumMultiplicity = remaining;
  if (scope === 'regular') {
    maximumMultiplicity = 1;
  }
  for (let degree = 1; degree <= remaining; degree++) {
    for (const sign of [1, -1] as const) {
      for (let size = 1; degree * size <= remaining && size <= maximumMultiplicity; size++) {
        let partitions: readonly (readonly number[])[] = [];
        if (scope === 'semisimple') {
          partitions = [Object.freeze(Array<number>(size).fill(1))];
        } else {
          partitions = integerPartitions(size);
        }
        for (const partition of partitions) {
          const block = Object.freeze({ degree, sign, partition });
          if (minimum !== undefined && comparePrimary(block, minimum) < 0) {
            continue;
          }
          for (const rest of primaryProfiles(remaining - degree * size, scope, block)) {
            yield Object.freeze([block, ...rest]);
          }
        }
      }
    }
  }
}
