import {
  q,
  ZERO,
  type LaurentPolynomial as Poly,
} from '../../../../../algebra/LaurentPolynomial.js';
import { e6Sign, type AdjointE6Field } from '../Parameters.js';
import type { E6Weight, E6JordanClass } from '../Jordan.js';
import { residual } from './Seeds.js';

// Generalized Springer block, equation (6) of the cubic-centre paper.
// The repeated columns are deliberately retained for the cuspidal complement.
/** Pure columns on which the cubic comparison survives. */
export function active(characteristic: AdjointE6Field['characteristic']): readonly number[] {
  if (characteristic === 'odd') {
    return [7, 10, 19, 20, 21, 23, 24];
  }
  return [7, 10, 19, 21, 22, 25, 26, 27];
}
const X = [
  [1, 1, -1, -1, 1, 1],
  [1, -1, 1, -1, 1, -1],
  [2, 2, 0, 0, -1, -1],
  [2, -2, 0, 0, -1, 1],
  [1, -1, -1, 1, 1, -1],
  [1, 1, 1, 1, 1, 1],
];
const T = [
  [q.pow(14)],
  [q.pow(11), q.pow(11)],
  [q.pow(10).mul(q.pow(2).add(1)), q.pow(10), q.pow(6)],
  [q.pow(9).mul(q.pow(4).add(1)), q.pow(9), q.pow(5), q.pow(5)],
  [q.pow(11), ZERO, q.pow(5), ZERO, q.pow(3)],
  [q.pow(8), q.pow(8), q.pow(4), q.pow(4), ZERO, q.pow(2)],
];

/** Open-positive IC coefficients on the six cubic supports, in increasing
 * order of the relative E₈ slots (142,143,144,145,152,153). */
export function cubicIC(i: number, j: number): Poly {
  return (T[[5, 4, 1, 0, 3, 2][i]][j] ?? ZERO).shift(1);
}

/** Relative Green function on the opposition-fixed pure lift in either form. */
export function pureGreen(
  relative: number,
  slot: number,
  characteristic: AdjointE6Field['characteristic'],
): Poly {
  const index = [0, 1, 2, 3, 3, 4, 5, 5][active(characteristic).indexOf(slot)];
  if (index === undefined) {
    throw new RangeError('Expected a split pure E6 column');
  }
  return T.reduce((s, r, i) => s.add((r[index] ?? ZERO).mul(X[i][relative])), ZERO);
}

/** First minus second in the D pair, extended by zero outside V₀ and V₃. */
export function residualDifference(row: E6Weight, c: E6JordanClass): Poly {
  const pair = residual(row);
  if (pair === 0) {
    return ZERO;
  }
  let orientation = Math.sign(pair);
  if (Math.abs(pair) === 1 && row.domain.armOrder === 3) {
    orientation = -orientation;
  }
  if (c.domain.type === 'E6') {
    const index = active(c.domain.field.characteristic).indexOf(c.columns[0]);
    if (index === 3 || index === 4) {
      if (index === 4) {
        orientation = -orientation;
      }
      return q.pow(6).mul(orientation);
    }
    if (c.domain.field.characteristic === 'odd' || (index !== 6 && index !== 7)) {
      return ZERO;
    }
    if (index === 7) {
      orientation = -orientation;
    }
  } else if (c.involution?.partition === '6') {
    // The fixed cubic origin on each quadratic mark is separate.
    orientation *= e6Sign(c.domain.field.form) * c.involution.sign;
  } else {
    return ZERO;
  }
  if (Math.abs(pair) === 2) {
    orientation = -orientation;
  }
  return q.pow(3).mul(orientation);
}
