import { integer } from '../algebra/Rational.js';
import type { PermutationGroupLimits } from './PermutationGroup.js';

/** Check the record boundary before reading or snapshotting optional allowances. */
export function checkOptions<T>(options: T, label: string): void {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Supply a ' + label + ' option record');
  }
}

/** Validate an explicit nonnegative exact bound without rounding. */
export function resourceBound(value: number | bigint | undefined, fallback: bigint): bigint {
  let result = fallback;
  if (value !== undefined) {
    result = integer(value);
  }
  if (result < 0n) {
    throw new RangeError('Resource bounds must be nonnegative integers');
  }
  return result;
}

/** Shared finite permutation limits for normalizers, twistings and word maps.
 * No root action or character provider is needed to validate the settings. */
export function permutationLimits(options: {
  readonly maximumObjects?: number | bigint;
  readonly maximumOperations?: number | bigint;
}): PermutationGroupLimits {
  return {
    maximumObjects: resourceBound(options.maximumObjects, 10000n),
    maximumOperations: resourceBound(options.maximumOperations, 10000000n),
  };
}
