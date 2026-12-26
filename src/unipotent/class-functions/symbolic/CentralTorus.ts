import { identity, type Matrix } from '../../../algebra/Matrix.js';
import { integer, Rational } from '../../../algebra/Rational.js';
import { torus } from '../../../rootdata/RootDatumConstructors.js';
import { moduloOne, pairing } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';

/** Finite Frobenius on columns of central point coordinates, including a trivial torus. */
export function centralFrobenius(rank: number, action?: Matrix): Matrix {
  const matrix = action ?? identity(rank);
  if (matrix.length !== rank) {
    throw new RangeError('The central Frobenius must have the given torus rank');
  }
  if (rank === 0) {
    return Object.freeze([]);
  }
  return torus(matrix).F;
}

/** Pair a torus weight with a rational point or with a lift of prescribed discrepancy. */
export function centralPairing(
  q: bigint,
  action: Matrix,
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
  let phase = new Rational(0);
  for (const [i, row] of action.entries()) {
    const error = pairing(row, point)
      .mul(q)
      .sub(point[i])
      .sub(discrepancy?.[i] ?? 0);
    if (error.denominator !== 1n) {
      throw new RangeError('The central torus point has the wrong Frobenius discrepancy');
    }
    phase = phase.add(point[i].mul(integer(weight[i])));
  }
  return moduloOne(phase);
}
