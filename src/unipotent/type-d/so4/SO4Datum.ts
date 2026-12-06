import { IntegerLattice } from '../../../algebra/IntegerLattice.js';
import { transpose } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { centralTorusQuotient } from '../../green/CentralTorusQuotient.js';

/** Integral semisimple isogenies of the two orthogonal A1 root components. */
export type D2Form = 'pso' | 'so' | 'spin';
const cache = new WeakMap<RootDatum, D2Form | false>();

/** Two A1 components form the rank-two orthogonal root system. */
export function isD2RootSystem(group: RootDatum): boolean {
  return (
    group.semisimpleRank === 2 &&
    group.components.length === 2 &&
    group.components.every((c) => c.type === 'A' && c.indices.length === 1)
  );
}

/**
 * Identify the integral form from X in the simply connected weight lattice P.
 * After the connected central quotient, indices one and four give Spin and PSO;
 * index two containing (1,1) gives diagonal SO. Coordinate index-two forms
 * remain SL2 x PGL2 and have no factor-interchanging lattice automorphism.
 * The criterion is invariant under integral ambient basis changes.
 */
export function d2Form(group: RootDatum): D2Form | undefined {
  const prior = cache.get(group);

  if (prior !== undefined) {
    if (prior === false) {
      return undefined;
    }

    return prior;
  }

  let result: D2Form | undefined;

  if (isD2RootSystem(group)) {
    const quotient = centralTorusQuotient(group).group;
    const image = new IntegerLattice(transpose(quotient.simplecoroots), 2);
    const torsion = image.quotient.torsion;

    if (torsion.length === 0) {
      result = 'spin';
    } else if (torsion.length === 2 && torsion.every((n) => n === 2n)) {
      result = 'pso';
    } else if (torsion.length === 1 && torsion[0] === 2n && image.contains([1, 1])) {
      result = 'so';
    }
  }

  cache.set(group, result ?? false);
  return result;
}

/** Recognize SO4's diagonal central quotient rather than an integral product. */
export function isCoupledSO4(group: RootDatum): boolean {
  return d2Form(group) === 'so';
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
