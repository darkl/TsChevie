import { ZERO, q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import {
  linearJordanLineQuotients,
  type NormalizedLinearBlock,
} from '../../../symbolic/signed-cycles/LinearBlocks.js';
import type { GOWeightedLineCharacter } from '../GSOTypes.js';
import {
  goOuterSteinbergData,
  goOuterSteinbergLineCoefficient,
  type GOOuterSteinbergData,
} from './GOOuterSteinberg.js';
import {
  goOuterPolarDualTraces,
  goOuterPolarTraces,
  type GOOuterPolarRow,
} from './GOOuterPolar.js';

/** One quotient-fibre coefficient on a normalized split singleton eigenspace. */
export interface GOOuterLineCoefficient {
  readonly block: NormalizedLinearBlock;
  readonly coefficient: LaurentPolynomial;
}

type LineFibre = (block: NormalizedLinearBlock, index: number) => LaurentPolynomial;

interface LineQuotient {
  readonly blocks: readonly NormalizedLinearBlock[];
  readonly lineCount: LaurentPolynomial;
}

/** Remove one rational singular line in the selected normalized split singleton.
 * The dual half retains its annihilator, so the same shortened partition describes both halves. */
function lineQuotients(
  blocks: readonly NormalizedLinearBlock[],
  index: number,
): readonly LineQuotient[] {
  const block = blocks[index];
  return Object.freeze(
    linearJordanLineQuotients(block.unipotentPartition).map((quotient) => {
      const remaining = blocks.flatMap((current, j) => {
        if (j !== index) {
          return [current];
        }
        if (quotient.partition.length === 0) {
          return [];
        }
        return [
          Object.freeze({
            ...current,
            multiplicity: current.multiplicity - 1,
            unipotentPartition: quotient.partition,
          }),
        ];
      });
      return Object.freeze({ blocks: Object.freeze(remaining), lineCount: quotient.lineCount });
    }),
  );
}

function polarLineFibre(
  blocks: readonly NormalizedLinearBlock[],
  steinberg: GOOuterSteinbergData,
  row: GOOuterPolarRow,
  dual: boolean = false,
): LineFibre {
  return (_block, index) => {
    let coefficient = ZERO;
    for (const quotient of lineQuotients(blocks, index)) {
      let trace: LaurentPolynomial;
      if (dual) {
        const data = goOuterSteinbergData(
          steinberg.rank - 1,
          steinberg.exchangedRank,
          quotient.blocks,
          steinberg.exchangedIdentity,
        );
        trace = goOuterPolarDualTraces(quotient.blocks, data)[row];
      } else {
        trace = goOuterPolarTraces(quotient.blocks)[row];
      }
      coefficient = coefficient.add(quotient.lineCount.mul(trace));
    }
    return coefficient;
  };
}

function lineFibre(
  blocks: readonly NormalizedLinearBlock[],
  steinberg: GOOuterSteinbergData,
  row: GOWeightedLineCharacter['row'],
): LineFibre {
  switch (row) {
    case 'weighted-line-steinberg':
      return (block, index) => goOuterSteinbergLineCoefficient(block, index, steinberg);
    case 'weighted-line':
      return (block) => q.pow(block.unipotentPartition.length).sub(1).divExact(q.sub(1));
    case 'weighted-line-polar-r':
      return polarLineFibre(blocks, steinberg, 'polar-r');
    case 'weighted-line-polar-s':
      return polarLineFibre(blocks, steinberg, 'polar-s');
    case 'weighted-line-polar-r-dual':
      return polarLineFibre(blocks, steinberg, 'polar-r', true);
    case 'weighted-line-polar-s-dual':
      return polarLineFibre(blocks, steinberg, 'polar-s', true);
  }
}

/** Sum a chosen quotient fibre over the fixed lines in each split singleton half.
 * All fibre choices share primary selection and preserve the normalized eigenvalue order. */
export function goOuterLineCoefficients(
  blocks: readonly NormalizedLinearBlock[],
  steinberg: GOOuterSteinbergData,
  row: GOWeightedLineCharacter['row'],
): readonly GOOuterLineCoefficient[] {
  const coefficients: GOOuterLineCoefficient[] = [];
  const fibre = lineFibre(blocks, steinberg, row);
  for (const [i, block] of blocks.entries()) {
    if (block.length !== 1 || block.sign !== 1) {
      continue;
    }
    const coefficient = fibre(block, i);
    if (!coefficient.isZero) {
      coefficients.push(Object.freeze({ block, coefficient }));
    }
  }
  return Object.freeze(coefficients);
}
