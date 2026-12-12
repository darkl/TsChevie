import type {
  ConstrainedExpressionData,
  SymplecticSemisimpleCycleParameter,
  SymplecticSelfDualBlock,
} from '../ConstrainedExpressionTypes.js';
import {
  cycleMultiplier,
  nonSelfDualCycleConditions,
  cycleExpressionData,
  type SignedCycleContext,
} from '../signed-cycles/SignedCycleData.js';
import { normalizedLinearBlocks, linearMatchingBlock } from '../signed-cycles/LinearBlocks.js';
import { selfDualBlockData } from './SymplecticSelfDualBlocks.js';
import { signedBlockMatches } from '../signed-cycles/SignedBlockMatching.js';

/** Construct arbitrary-rank mixed expressions with repeated non-self-dual eigenvalue orbits. */
export function semisimpleSymplecticCycleData(
  context: SignedCycleContext,
  parameter: SymplecticSemisimpleCycleParameter,
  maximumTerms: number,
): ConstrainedExpressionData<SymplecticSemisimpleCycleParameter> {
  const mu = cycleMultiplier(context.frame, parameter.multiplier);
  const selfDual = selfDualBlockData(
    parameter.selfDualBlocks ?? [],
    mu,
    context.group.semisimpleRank,
    context.frame.similitude,
  );
  const { blocks, elements } = normalizedLinearBlocks(
    parameter,
    context.group.semisimpleRank - selfDual.rank,
    mu,
  );
  let extra: { readonly selfDualBlocks?: readonly SymplecticSelfDualBlock[] } = {};
  if (parameter.selfDualBlocks !== undefined) {
    extra = { selfDualBlocks: selfDual.blocks };
  }
  const matching = [...blocks.map((block) => linearMatchingBlock(block, mu)), ...selfDual.matching];
  return cycleExpressionData(
    context,
    {
      parameter: Object.freeze({ ...parameter, ...extra, multiplier: mu, cycles: blocks }),
      multiplier: mu,
      selfDualUnipotentOrbit: selfDual.unipotentOrbit,
      elements: Object.freeze([...elements, ...selfDual.elements]),
      conditions: Object.freeze([
        ...nonSelfDualCycleConditions(blocks, mu),
        ...selfDual.conditions,
      ]),
    },
    (target) => signedBlockMatches(matching, target, maximumTerms),
  );
}
