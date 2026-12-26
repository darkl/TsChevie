import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { NormalizedLinearBlock } from '../../../symbolic/signed-cycles/LinearBlocks.js';
import type { GOWeightedLineCharacter } from '../GSOTypes.js';
import { goOuterSteinbergLineCoefficient, type GOOuterSteinbergData } from './GOOuterSteinberg.js';
import { goOuterPolarLineCoefficient, goOuterPolarTraces } from './GOOuterPolar.js';

interface LineCoefficient {
  readonly block: NormalizedLinearBlock;
  readonly coefficient: LaurentPolynomial;
}

/** Count rational eigenlines with the canonical trivial, Steinberg or polar quotient fibre.
 * Quotient branches share the normalized GL primary and the existing ordered polar traces. */
export function goOuterLineCoefficients(
  blocks: readonly NormalizedLinearBlock[],
  steinberg: GOOuterSteinbergData,
  row: GOWeightedLineCharacter['row'],
): readonly LineCoefficient[] {
  const coefficients: LineCoefficient[] = [];
  const quotientSteinberg = row === 'weighted-line-steinberg';
  const polarTraces = goOuterPolarTraces(blocks);
  for (const [i, block] of blocks.entries()) {
    if (block.length !== 1 || block.sign !== 1) {
      continue;
    }
    let coefficient = q.pow(block.unipotentPartition.length).sub(1).divExact(q.sub(1));
    if (quotientSteinberg) {
      coefficient = goOuterSteinbergLineCoefficient(block, i, steinberg);
      if (coefficient.isZero) {
        continue;
      }
    }
    if (row === 'weighted-line-polar-r') {
      coefficient = goOuterPolarLineCoefficient(block, polarTraces, 'polar-r');
    } else if (row === 'weighted-line-polar-s') {
      coefficient = goOuterPolarLineCoefficient(block, polarTraces, 'polar-s');
    }
    coefficients.push(Object.freeze({ block, coefficient }));
  }
  return Object.freeze(coefficients);
}
