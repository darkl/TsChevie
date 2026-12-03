import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';

/** Check the supported D graph action in the datum's actual simple-root order. */
export function validateTypeDTwist(group: RootDatum, coset: RootDatumCoset): void {
  const indices = group.components[0].indices;

  if (!indices.every((root, i) => coset.phi[root] === indices[i < 2 ? 1 - i : i])) {
    throw new RangeError('Type D class metadata supports only the order-two diagram twist');
  }
}
