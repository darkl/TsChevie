import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';

/** Check the supported D graph action in the datum's actual simple-root order. */
export function validateTypeDTwist(
  group: RootDatum,
  characteristic: number,
  coset: RootDatumCoset,
): void {
  if (characteristic === 2) {
    throw new RangeError('Twisted type D class metadata currently requires odd characteristic');
  }

  const indices = group.components[0].indices;

  if (!indices.every((root, i) => coset.phi[root] === indices[i < 2 ? 1 - i : i])) {
    throw new RangeError('Type D class metadata supports only the order-two diagram twist');
  }
}
