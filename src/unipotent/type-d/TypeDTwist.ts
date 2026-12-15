import { isD2RootSystem } from './so4/SO4Datum.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';

/** Return the supported graph-action order in the datum's actual simple-root indices. */
export function validateTypeDTwist(group: RootDatum, coset: RootDatumCoset): 2 | 3 {
  let indices = group.components[0].indices;
  if (isD2RootSystem(group)) {
    indices = group.components.flatMap((component) => [...component.indices]);
  }

  if (indices.every((root, i) => coset.phi[root] === indices[i < 2 ? 1 - i : i])) {
    return 2;
  }

  if (
    indices.length === 4 &&
    [
      [1, 3, 2, 0],
      [3, 0, 2, 1],
    ].some((action) => indices.every((root, i) => coset.phi[root] === indices[action[i]]))
  ) {
    return 3;
  }

  throw new RangeError('Type D class metadata supports order-two and triality diagram twists');
}
