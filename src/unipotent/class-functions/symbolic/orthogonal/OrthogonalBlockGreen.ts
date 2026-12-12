import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { classicalValueData } from '../../../classical/ClassicalFamily.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import type {
  RelativeSignedCycle,
  SignedMatchingBlock,
} from '../signed-cycles/SignedBlockMatching.js';
import { symbolicConstant } from '../SymbolicElements.js';
import type { OrthogonalBlockChoice } from './OrthogonalBlockClasses.js';

/** Centralizer in the connected SO factor. Only nonidentity inputs need a rational class size. */
export function orthogonalUnipotentOrder(block: OrthogonalBlockChoice): LaurentPolynomial {
  if (block.identity) {
    return block.order;
  }
  if (block.family === undefined) {
    throw new Error('A torus only has identity unipotence');
  }
  const size = classicalValueData(block.family()).classSizes[block.greenColumns[0]];
  if ('denominator' in size) {
    return block.order.mul(size.denominator).divExact(size.numerator);
  }
  return block.order.divExact(size);
}

// The order contains the q-part in its valuation. The rational rank of
// an anisotropic D form is one less than its absolute rank.
function identityGreen(
  block: OrthogonalBlockChoice,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial {
  let result = block.order.shift(-block.order.valuation);
  let parity = block.orbit.rank;
  if (block.form === 'nonsplit') {
    parity--;
  }
  for (const cycle of cycles) {
    result = result.divExact(q.pow(cycle.length).sub(cycle.sign));
    if (cycle.sign === 1) {
      parity--;
    }
  }
  if (parity % 2 !== 0) {
    return result.neg();
  }
  return result;
}

/**
 * A very-even SO orbit has two orientations. On a split D torus class
 * either constituent row can be used provided both component transports
 * are included: the outer isometry swaps rows and columns simultaneously.
 * For a fixed rational column its two contributions agree.
 */
function greenSum(
  block: OrthogonalBlockChoice,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial {
  const even = block.form !== undefined;
  if (block.identity) {
    const value = identityGreen(block, cycles);
    if (even) {
      return value.mul(2);
    }
    return value;
  }
  if (block.family === undefined) {
    throw new Error('Expected a rooted orthogonal factor');
  }
  const family = block.family();
  const parts = (sign: 1 | -1) =>
    cycles
      .filter((c) => c.sign === sign)
      .map((c) => c.length)
      .sort((a, b) => b - a);
  const key = JSON.stringify([parts(1), parts(-1)]);
  const row = family.series[0].rowBipartitions.findIndex((pair) => JSON.stringify(pair) === key);
  if (row < 0) {
    throw new Error('The prescribed orthogonal torus has no ordinary Green row');
  }
  const values = classicalValueData(family).green[row];
  const value = (index: number) =>
    integralLeviPolynomialPower(values[index].toRationalPolynomial(), 1);
  const first = value(block.greenColumns[0]);
  if (!even) {
    return first;
  }
  return first.add(value(block.greenColumns[1] ?? block.greenColumns[0]));
}

/** Allocate a ±1 eigenspace subject to its full Witt sign and return its component sum. */
export function orthogonalMatchingBlock(block: OrthogonalBlockChoice): SignedMatchingBlock {
  let eigenvalue: 1 | -1 = 1;
  let sign: { readonly requiredSign?: 1 | -1 } = {};
  if (block.form !== undefined) {
    eigenvalue = -1;
    sign = { requiredSign: 1 };
    if (block.form === 'nonsplit') {
      sign = { requiredSign: -1 };
    }
  }
  return Object.freeze({
    ...sign,
    capacity: block.orbit.rank,
    phases: Object.freeze([symbolicConstant(eigenvalue)]),
    relativeCycle(cycle: RelativeSignedCycle): RelativeSignedCycle {
      return cycle;
    },
    greenValue(cycles: readonly RelativeSignedCycle[]): LaurentPolynomial {
      return greenSum(block, cycles);
    },
  });
}
