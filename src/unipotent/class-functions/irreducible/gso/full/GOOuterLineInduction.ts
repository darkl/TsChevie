import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { NormalizedLinearBlock } from '../../../symbolic/signed-cycles/LinearBlocks.js';
import type { GOWeightedLineCharacter } from '../GSOTypes.js';
import { goOuterSteinbergLineCoefficient, type GOOuterSteinbergData } from './GOOuterSteinberg.js';
import {
  goOuterPolarLineCoefficient,
  goOuterPolarTraces,
  type GOOuterPolarRow,
} from './GOOuterPolar.js';

/** One quotient-fibre coefficient on a normalized split singleton eigenspace. */
export interface GOOuterLineCoefficient {
  readonly block: NormalizedLinearBlock;
  readonly coefficient: LaurentPolynomial;
}

type LineFibre = (block: NormalizedLinearBlock, index: number) => LaurentPolynomial;

function polarLineFibre(blocks: readonly NormalizedLinearBlock[], row: GOOuterPolarRow): LineFibre {
  const traces = goOuterPolarTraces(blocks);
  return (block) => goOuterPolarLineCoefficient(block, traces, row);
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
      return polarLineFibre(blocks, 'polar-r');
    case 'weighted-line-polar-s':
      return polarLineFibre(blocks, 'polar-s');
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
