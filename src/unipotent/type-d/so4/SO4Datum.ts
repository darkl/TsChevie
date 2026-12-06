import { IntegerLattice } from '../../../algebra/IntegerLattice.js';
import { transpose } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { centralTorusQuotient } from '../../green/CentralTorusQuotient.js';

const cache = new WeakMap<RootDatum, boolean>();

/**
 * Recognize the diagonal central quotient of two A1 factors integrally.
 * After removing the connected central torus, the image X in P=Z² has index
 * two and contains the vector weight (1,1). The two coordinate index-two
 * lattices are the genuine SL2 x PGL2 forms and remain on the product path.
 * This criterion is invariant under ambient integral basis changes and root reversal.
 */
export function isCoupledSO4(group: RootDatum): boolean {
  const prior = cache.get(group);

  if (prior !== undefined) {
    return prior;
  }

  let result = false;

  if (
    group.semisimpleRank === 2 &&
    group.components.length === 2 &&
    group.components.every((c) => c.type === 'A' && c.indices.length === 1)
  ) {
    const quotient = centralTorusQuotient(group).group;
    const image = new IntegerLattice(transpose(quotient.simplecoroots), 2);
    result =
      image.quotient.torsion.length === 1 &&
      image.quotient.torsion[0] === 2n &&
      image.contains([1, 1]);
  }

  cache.set(group, result);
  return result;
}

/**
 * Supply the semisimple SO4 quotient while retaining caller context at the public boundary.
 * A root-fixed finite-order action on the central torus is included. The induced
 * semisimple action must be the identity; factor-permuting twisted D2 is separate.
 * @throws RangeError for another integral isogeny or a nontrivial semisimple Frobenius.
 */
export function splitSO4Datum(group: RootDatum, coset?: RootDatumCoset): RootDatum {
  if (!isCoupledSO4(group)) {
    throw new RangeError('SO4 data require the diagonal central quotient of two A1 root data');
  }

  const quotient = centralTorusQuotient(group, coset);

  if (quotient.coset !== undefined && quotient.coset.order !== 1) {
    throw new RangeError(
      'Split SO4 requires root-fixing Frobenius; factor-permuting twisted D2 is outside this provider',
    );
  }

  return quotient.group;
}
