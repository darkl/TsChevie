import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { so4PositiveSwapRow } from '../../../type-d/so4/SO4Data.js';
import { classicalValueData } from '../../../classical/ClassicalFamily.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import type {
  OrientedGreenValues,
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

/** A shifted Green row on the connected vector labels, in the specified Springer series. */
export function orthogonalGreenRow(
  block: OrthogonalBlockChoice,
  cycles: readonly RelativeSignedCycle[],
  defect: number,
): (column: number) => LaurentPolynomial {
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
  const index = family.springer.series.findIndex((s) => s.defect === defect);
  if (index < 0) {
    throw new Error('Missing orthogonal Springer defect');
  }
  const series = family.series[index];
  let row = series.rowBipartitions.findIndex((pair, i) => {
    if (JSON.stringify(pair) !== key) {
      return false;
    }
    // In the D fork a pure permutation meets the second-end parabolic.
    return series.rowDegeneracies?.[i] !== 0;
  });
  if (series.rowDegeneracies?.[row] === 1 && block.orbit.rank === 2) {
    // D2 uses the native product order on A1 x A1, just as for SO4
    // class lookup. Its swap row is specified by the same axis map.
    row = so4PositiveSwapRow;
  }
  if (row < 0) {
    throw new Error('The prescribed orthogonal torus has no Green row in this series');
  }
  const offset = family.series
    .slice(0, index)
    .reduce((sum, s) => sum + s.rowBipartitions.length, 0);
  const values = classicalValueData(family).green[offset + row];
  return (index: number) => integralLeviPolynomialPower(values[index].toRationalPolynomial(), 1);
}

/**
 * Use the pure permutation representative when a positive all-even
 * partition splits. The caller accounts for the diagonal change of
 * signs to this representative in the joint transport parity.
 */
function greenTransports(
  block: OrthogonalBlockChoice,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial | OrientedGreenValues {
  const even = block.form !== undefined;
  if (block.identity) {
    const direct = identityGreen(block, cycles);
    if (even) {
      return { direct, reversed: direct };
    }
    return direct;
  }
  const value = orthogonalGreenRow(block, cycles, Number(!even));
  const direct = value(block.greenColumns[0]);
  if (!even) {
    return direct;
  }
  let reversed = direct;
  if (block.greenColumns.length === 2) {
    reversed = value(block.greenColumns[1]);
  }
  return { direct, reversed };
}

/** Allocate one ±1 eigenspace with its own Witt sign. Keep the two determinant actions separate. */
export function orthogonalMatchingBlock(
  block: OrthogonalBlockChoice,
  eigenvalue: 1 | -1,
): SignedMatchingBlock {
  let sign: { readonly requiredSign?: 1 | -1 } = {};
  if (block.form !== undefined) {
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
    greenValue(cycles: readonly RelativeSignedCycle[]): LaurentPolynomial | OrientedGreenValues {
      return greenTransports(block, cycles);
    },
  });
}
