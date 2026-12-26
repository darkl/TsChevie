import { ZERO, q, LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import {
  linearJordanLineQuotients,
  type NormalizedLinearBlock,
} from '../../../symbolic/signed-cycles/LinearBlocks.js';
import {
  goOuterSteinbergLineCoefficient,
  goOuterSteinbergTrace,
  type GOOuterSteinbergData,
} from './GOOuterSteinberg.js';

/** Intrinsic nonperpendicular-adjacency order of the two polar constituents. */
export type GOOuterPolarRow = 'polar-r' | 'polar-s';

/** The polar degree or its positive Alvis–Curtis dual in the supplied rank and Witt form. */
export function goOuterPolarDegree(
  rank: number,
  form: 'split' | 'nonsplit',
  row: GOOuterPolarRow,
  dual: boolean = false,
): LaurentPolynomial {
  const degrees = q
    .pow(2 * (rank - 1))
    .sub(1)
    .divExact(q.pow(2).sub(1));
  let degree = degrees.mul(q.pow(2));
  if (row === 'polar-s') {
    degree = degrees.mul(q).add(q.pow(rank - 1).mul(1 - 2 * Number(form === 'nonsplit')));
  }
  if (dual) {
    return new LaurentPolynomial(
      [...degree.coefficients].reverse(),
      rank * (rank - 1) - degree.degree,
    );
  }
  return degree;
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

/** Ordered polar Alvis–Curtis duals, with the extensions occurring in trivial-line Steinberg induction.
 * The keys retain the original nonperpendicular-adjacency order.
 * See docs/orthogonal-polar-duality.md for the singleton and canonical Steinberg signs. */
export function goOuterPolarDualTraces(
  blocks: readonly NormalizedLinearBlock[],
  data: GOOuterSteinbergData,
): Readonly<Record<GOOuterPolarRow, LaurentPolynomial>> {
  let positive = ZERO,
    negative = ZERO;
  for (const [i, block] of blocks.entries()) {
    const coefficient = goOuterSteinbergLineCoefficient(block, i, data);
    if (block.sign === 1) {
      positive = positive.add(coefficient);
    } else {
      negative = negative.add(coefficient);
    }
  }
  return Object.freeze({
    'polar-r': positive.sub(negative),
    'polar-s': positive.add(negative).sub(goOuterSteinbergTrace(data)),
  });
}
