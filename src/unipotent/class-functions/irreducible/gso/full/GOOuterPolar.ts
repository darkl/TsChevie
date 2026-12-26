import { ZERO, q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import {
  linearJordanLineQuotients,
  type NormalizedLinearBlock,
} from '../../../symbolic/signed-cycles/LinearBlocks.js';

/** Intrinsic nonperpendicular-adjacency order of the two polar constituents. */
export type GOOuterPolarRow = 'polar-r' | 'polar-s';

/** The singular-line summand degree in a supplied even vector rank and Witt form. */
export function goOuterPolarDegree(
  rank: number,
  form: 'split' | 'nonsplit',
  row: GOOuterPolarRow,
): LaurentPolynomial {
  const degrees = q
    .pow(2 * (rank - 1))
    .sub(1)
    .divExact(q.pow(2).sub(1));
  if (row === 'polar-r') {
    return degrees.mul(q.pow(2));
  }
  return degrees.mul(q).add(q.pow(rank - 1).mul(1 - 2 * Number(form === 'nonsplit')));
}

/** Ordered polar traces on any normalized odd-q nonsquare outer Jordan class. */
export function goOuterPolarTraces(
  blocks: readonly NormalizedLinearBlock[],
): Readonly<Record<GOOuterPolarRow, LaurentPolynomial>> {
  let positive = ZERO,
    negative = ZERO;
  for (const block of blocks) {
    if (block.length !== 1) {
      continue;
    }
    const t = q.mul(block.sign);
    const lines = t.pow(block.unipotentPartition.length).sub(1).divExact(t.sub(1));
    if (block.sign === 1) {
      positive = positive.add(lines);
    } else {
      negative = negative.add(lines);
    }
  }
  return Object.freeze({
    'polar-r': positive.sub(negative),
    'polar-s': positive.add(negative).sub(1),
  });
}

/** Sum a chosen polar quotient trace over the fixed lines on one split singleton half. */
export function goOuterPolarLineCoefficient(
  block: NormalizedLinearBlock,
  traces: Readonly<Record<GOOuterPolarRow, LaurentPolynomial>>,
  row: GOOuterPolarRow,
): LaurentPolynomial {
  const before = q.pow(block.unipotentPartition.length).sub(1).divExact(q.sub(1));
  let coefficient = ZERO;
  for (const quotient of linearJordanLineQuotients(block.unipotentPartition)) {
    const after = q.pow(quotient.partition.length).sub(1).divExact(q.sub(1));
    const trace = traces[row].sub(before).add(after);
    coefficient = coefficient.add(quotient.lineCount.mul(trace));
  }
  return coefficient;
}
