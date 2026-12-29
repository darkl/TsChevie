import {
  freezeMatrix,
  identity,
  integerInverse,
  standaloneFrobeniusOrder,
  validateMatrix,
  type Matrix,
} from '../../../algebra/Matrix.js';
import { integer, Rational } from '../../../algebra/Rational.js';
import { moduloOne, pairing } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';

type IntegralAction = readonly (readonly (number | bigint)[])[];

/** Finite Frobenius on columns of central point coordinates, including a trivial torus. */
export function centralFrobenius(rank: number, action?: Matrix): Matrix {
  const matrix = action ?? identity(rank);
  if (matrix.length !== rank) {
    throw new RangeError('The central Frobenius must have the given torus rank');
  }
  // A torus has no root or chamber conditions. Retain the same
  // unimodularity and order checks without constructing a root datum.
  validateMatrix(matrix, rank);
  integerInverse(matrix);
  standaloneFrobeniusOrder(matrix);
  return freezeMatrix(matrix);
}

/**
 * Compute (qφ−1)x on a rational lift, before reducing modulo the lattice.
 * For a weight use the transposed action. The integral part matters when
 * reconstructing an ambient weight after a central isogeny.
 */
export function torusDiscrepancy(
  q: bigint,
  action: IntegralAction,
  point: readonly Rational[],
): readonly Rational[] {
  return action.map((row, i) => pairing(row, point).mul(q).sub(point[i]));
}

/** A point in the supplied basis is rational exactly when its discrepancy is integral. */
export function rationalTorusPoint(q: bigint, action: Matrix, point: readonly Rational[]): boolean {
  return (
    point.length === action.length &&
    torusDiscrepancy(q, action, point).every((x) => x.denominator === 1n)
  );
}

/** Pair a torus weight with a rational point or with a lift of prescribed discrepancy. */
export function centralPairing(
  q: bigint,
  action: IntegralAction,
  weight: readonly (number | bigint)[],
  point: readonly Rational[],
  discrepancy?: readonly Rational[],
): Rational {
  if (
    point.length !== action.length ||
    weight.length !== point.length ||
    (discrepancy !== undefined && discrepancy.length !== point.length)
  ) {
    throw new RangeError('Supply one point and weight coordinate per central direction');
  }
  const errors = torusDiscrepancy(q, action, point);
  if (errors.some((x, i) => x.sub(discrepancy?.[i] ?? 0).denominator !== 1n)) {
    throw new RangeError('The central torus point has the wrong Frobenius discrepancy');
  }

  const phase = point.reduce(
    (total, x, i) => total.add(x.mul(integer(weight[i]))),
    new Rational(0),
  );
  return moduloOne(phase);
}
