import {
  q,
  ZERO,
  type LaurentPolynomial as Poly,
} from '../../../../../algebra/LaurentPolynomial.js';
import type { E6Weight } from '../Jordan.js';
import { residual } from './Seeds.js';

// Generalized Springer block, equation (6) of the cubic-centre paper.
// The repeated columns are deliberately retained for the cuspidal complement.
export const active = [7, 10, 19, 21, 22, 25, 26, 27];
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

/** Relative Green function on the opposition-fixed pure lift in either form. */
export function pureGreen(relative: number, slot: number): Poly {
  const index = [0, 1, 2, 3, 3, 4, 5, 5][active.indexOf(slot)];
  if (index === undefined) {
    throw new RangeError('Expected a split pure E6 column');
  }
  return T.reduce((s, r, i) => s.add((r[index] ?? ZERO).mul(X[i][relative])), ZERO);
}

/** First minus second in the D pair, with reversed sign for the second ordered slot. */
export function pureDifference(row: E6Weight, slot: number): Poly {
  const pair = residual(row);
  if (pair === 0 || ![21, 22, 26, 27].includes(slot)) {
    return ZERO;
  }
  const regular = slot >= 26;
  let sign = Math.sign(pair);
  if (slot === 22 || slot === 27) {
    sign = -sign;
  }
  if ((Math.abs(pair) === 1 && row.domain.armOrder === 3) || (Math.abs(pair) === 2 && regular)) {
    sign = -sign;
  }
  if (regular) {
    return q.pow(3).mul(sign);
  }
  return q.pow(6).mul(sign);
}
