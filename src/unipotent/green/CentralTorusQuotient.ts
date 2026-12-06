import { smithNormalForm } from '../../algebra/IntegerLattice.js';
import {
  bigInverse,
  bigMultiply,
  toBig,
  toNumbers,
  transpose,
  type BigMatrix,
} from '../../algebra/Matrix.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';

interface QuotientBasis {
  readonly group: RootDatum;
  readonly coordinates: BigMatrix;
  readonly inverse: BigMatrix;
}

interface CentralQuotient {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset | undefined;
}

const bases = new WeakMap<RootDatum, QuotientBasis>();

function quotientBasis(group: RootDatum) {
  let result = bases.get(group);

  if (result === undefined) {
    const rank = group.semisimpleRank;
    const coordinates = smithNormalForm(group.simpleroots, group.rank).right;
    const inverse = bigInverse(coordinates);

    // R*V has zero trailing columns. The first rank rows of V^-1 therefore
    // form the saturated character lattice X intersect span_Q(R), which is
    // X(G/T). Restrict coroots to its integral dual, retaining every root
    // index and the original Cartan matrix. Saturating the root span retains
    // the isogeny of the quotient by the connected central torus.
    const roots = toNumbers(
      bigMultiply(toBig(group.simpleroots), coordinates).map((row) => row.slice(0, rank)),
    );
    const coroots = toNumbers(
      bigMultiply(toBig(group.simplecoroots), transpose(inverse)).map((row) => row.slice(0, rank)),
    );
    result = { group: new RootDatum(roots, coroots, { rank }), coordinates, inverse };
    bases.set(group, result);
  }

  return result;
}

/**
 * Internal family input G/T for the maximal central torus T, with its induced Frobenius.
 * Central torus quotients preserve unipotent classes, local systems, class sizes and Green
 * values. Their finite group and centralizer orders each retain the same torus factor.
 * The public UnipotentClasses record continues to hold the caller's full datum and coset;
 * this operation changes only the data supplied to its semisimple family provider.
 * @throws RangeError for a coset of a different datum or unsafe induced integral coordinates.
 */
export function centralTorusQuotient(group: RootDatum, coset?: RootDatumCoset): CentralQuotient {
  if (coset !== undefined && coset.W !== group) {
    throw new RangeError('The Frobenius coset must belong to the supplied root datum');
  }

  if (group.rank === group.semisimpleRank) {
    return { group, coset };
  }

  const basis = quotientBasis(group);

  if (coset === undefined) {
    return { group: basis.group, coset: undefined };
  }

  // Character rows change by x -> x*V, so the ambient action becomes
  // V^-1*F*V. Its leading block is the action on X(G/T), even when F
  // mixes central coordinates or has nontrivial order only on the torus.
  const action = bigMultiply(bigMultiply(basis.inverse, toBig(coset.F)), basis.coordinates);
  const rank = group.semisimpleRank;

  if (action.slice(0, rank).some((row) => row.slice(rank).some((value) => value !== 0n))) {
    throw new Error('Frobenius failed to preserve the saturated root span');
  }

  const F = toNumbers(action.slice(0, rank).map((row) => row.slice(0, rank)));

  return { group: basis.group, coset: new RootDatumCoset(basis.group, F) };
}
