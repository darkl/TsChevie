import type {
  ConstrainedExpressionData,
  OddOrthogonalJordanParameter,
} from '../ConstrainedExpressionTypes.js';
import { symbolicConstant } from '../SymbolicElements.js';
import { normalizedLinearBlocks, linearMatchingBlock } from '../signed-cycles/LinearBlocks.js';
import { signedBlockMatches } from '../signed-cycles/SignedBlockMatching.js';
import {
  cycleExpressionData,
  nonSelfDualCycleConditions,
  type SignedCycleContext,
} from '../signed-cycles/SignedCycleData.js';
import { orthogonalParameters, orthogonalSelections } from './OrthogonalBlockClasses.js';
import { orthogonalMatchingBlock } from './OrthogonalBlockGreen.js';

/**
 * Assign each signed torus cycle to a single primary part. The −1 block
 * carries the parity condition and the full component sum. The odd +1
 * factor contributes its connected Green value exactly once.
 */
export function oddOrthogonalJordanData(
  context: SignedCycleContext,
  parameter: OddOrthogonalJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<OddOrthogonalJordanParameter> {
  if ('multiplier' in parameter || 'selfDualBlocks' in parameter) {
    throw new RangeError('Odd SO uses separate +1 and −1 spaces with multiplier one');
  }
  const rank = context.group.semisimpleRank;
  const unit = symbolicConstant(1);
  const { positive, negative } = orthogonalSelections(rank, parameter.plusOne, parameter.minusOne);
  const remaining = rank - positive.orbit.rank - (negative?.orbit.rank ?? 0);
  const { blocks, elements } = normalizedLinearBlocks(parameter, remaining, unit);
  const matching = blocks.map((block) => linearMatchingBlock(block, unit));
  if (positive.orbit.rank > 0) {
    matching.push(orthogonalMatchingBlock(positive));
  }
  if (negative !== undefined) {
    matching.push(orthogonalMatchingBlock(negative));
  }
  return cycleExpressionData(
    context,
    {
      parameter: Object.freeze({
        kind: 'odd-orthogonal',
        stratum: 'semisimple-cycles',
        cycles: blocks,
        ...orthogonalParameters(positive, negative),
      }),
      multiplier: unit,
      elements,
      conditions: Object.freeze([
        Object.freeze({ kind: 'characteristic-not' as const, prime: 2 }),
        ...nonSelfDualCycleConditions(blocks, unit),
      ]),
    },
    (target) => signedBlockMatches(matching, target, maximumTerms),
  );
}
