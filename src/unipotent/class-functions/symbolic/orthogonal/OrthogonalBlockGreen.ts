import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { typeDOddGreenColumn, typeDUnipotentColumn } from '../../../type-d/TypeDColumn.js';
import { so4PositiveSwapRow } from '../../../type-d/so4/SO4Data.js';
import { classicalValueData } from '../../../classical/ClassicalFamily.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import {
  signedCycleType,
  type OrientedGreenValues,
  type RelativeSignedCycle,
  type SignedMatchingBlock,
} from '../signed-cycles/SignedBlockMatching.js';
import { symbolicConstant } from '../SymbolicElements.js';
import type { OrthogonalBlockChoice } from './OrthogonalBlockClasses.js';
import { connectedFixedCentralizer } from './EvenFixedOrders.js';
import type { CharacteristicTwoBlock } from './CharacteristicTwoBlocks.js';

/** The connected factor with its selected orbit of rational Green columns. */
export type OrthogonalGreenBlock = OrthogonalBlockChoice | CharacteristicTwoBlock;

function blockForm(block: OrthogonalGreenBlock): 'split' | 'nonsplit' | undefined {
  if ('info' in block) {
    return block.info.form;
  }
  return block.form;
}

function blockRank(block: OrthogonalGreenBlock): number {
  if ('info' in block) {
    return block.info.rank;
  }
  return block.orbit.rank;
}

/** Centralizer in the connected SO factor. Only nonidentity inputs need a rational class size. */
export function orthogonalUnipotentOrder(block: OrthogonalGreenBlock): LaurentPolynomial {
  if (block.identity) {
    return block.order;
  }
  if ('info' in block) {
    const order = connectedFixedCentralizer(block.info);
    if (order !== undefined) {
      return order;
    }
  }
  if (block.family === undefined) {
    throw new Error('A torus only has identity unipotence');
  }
  let column = block.greenColumns[0];
  if ('column' in block) {
    column = block.column;
  }
  const size = classicalValueData(block.family()).classSizes[column];
  if ('denominator' in size) {
    return block.order.mul(size.denominator).divExact(size.numerator);
  }
  return block.order.divExact(size);
}

// The order contains the q-part in its valuation. The rational rank of
// an anisotropic D form is one less than its absolute rank.
function identityGreen(
  block: OrthogonalGreenBlock,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial {
  let result = block.order.shift(-block.order.valuation);
  let parity = blockRank(block) - Number(blockForm(block) === 'nonsplit');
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
  block: OrthogonalGreenBlock,
  cycles: readonly RelativeSignedCycle[],
  defect: number,
): (column: number) => LaurentPolynomial {
  const partitions = signedCycleType(cycles);
  // In characteristic two, read only the requested D columns. The native
  // low-rank A frames still use the complete classical family below.
  if (defect === 0 && 'info' in block && block.info.rank >= 4) {
    const { rank, form } = block.info;
    return (column) =>
      integralLeviPolynomialPower(
        typeDUnipotentColumn(rank, form === 'nonsplit', column).green(partitions, 1),
        1,
      );
  }
  if (!('info' in block) && block.form !== undefined && block.orbit.rank >= 4) {
    const twisted = block.form === 'nonsplit';
    let fork: 1 | undefined;
    if (
      defect === 0 &&
      !twisted &&
      partitions[1].length === 0 &&
      partitions[0].every((n) => n % 2 === 0)
    ) {
      fork = 1;
    }
    return (column) =>
      integralLeviPolynomialPower(
        typeDOddGreenColumn(block.orbit.rank, twisted, column, defect, partitions, fork),
        1,
      );
  }
  if (block.family === undefined) {
    throw new Error('Expected a rooted orthogonal factor');
  }
  const family = block.family();
  const key = JSON.stringify(partitions);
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
  if (series.rowDegeneracies?.[row] === 1 && family.rank === 2) {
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
  block: OrthogonalGreenBlock,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial | OrientedGreenValues {
  const even = blockForm(block) !== undefined;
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
  block: OrthogonalGreenBlock,
  eigenvalue: 1 | -1,
): SignedMatchingBlock {
  let sign: { readonly requiredSign?: 1 | -1 } = {};
  const form = blockForm(block);
  if (form !== undefined) {
    sign = { requiredSign: 1 };
    if (form === 'nonsplit') {
      sign = { requiredSign: -1 };
    }
  }
  return Object.freeze({
    ...sign,
    capacity: blockRank(block),
    phases: Object.freeze([symbolicConstant(eigenvalue)]),
    relativeCycle(cycle: RelativeSignedCycle): RelativeSignedCycle {
      return cycle;
    },
    greenValue(cycles: readonly RelativeSignedCycle[]): LaurentPolynomial | OrientedGreenValues {
      return greenTransports(block, cycles);
    },
  });
}
