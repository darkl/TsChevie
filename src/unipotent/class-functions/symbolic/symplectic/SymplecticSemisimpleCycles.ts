import type { SymbolicElement, SymbolicClassCondition } from '../SymbolicElementTypes.js';
import type { SignedMatchingBlock } from '../signed-cycles/SignedBlockMatching.js';
import type {
  ConstrainedExpressionData,
  SymplecticSemisimpleCycleParameter,
  SymplecticSelfDualBlock,
  SymbolicSelfDualUnipotentOrbit,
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

/** Pure normalized class data and lazy factor rules, shared by marking and torus formulas. */
export interface SymplecticSemisimpleClassData {
  readonly parameter: SymplecticSemisimpleCycleParameter;
  readonly multiplier: SymbolicElement;
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly selfDualUnipotentOrbit: SymbolicSelfDualUnipotentOrbit | undefined;
  readonly matching: readonly SignedMatchingBlock[];
}

/**
 * Normalize fields, partitions and rational labels independently of a torus.
 * Factor rules retain their Green computations lazily; class marking reads
 * only the normalized parameter, elements and class conditions.
 */
export function symplecticSemisimpleClassData(
  frame: Pick<SignedCycleContext['frame'], 'similitude'>,
  rank: number,
  parameter: SymplecticSemisimpleCycleParameter,
): SymplecticSemisimpleClassData {
  const mu = cycleMultiplier(frame, parameter.multiplier);
  const selfDual = selfDualBlockData(parameter.selfDualBlocks ?? [], mu, rank, frame.similitude);
  const { blocks, elements } = normalizedLinearBlocks(parameter, rank - selfDual.rank, mu);
  let extra: { readonly selfDualBlocks?: readonly SymplecticSelfDualBlock[] } = {};
  if (parameter.selfDualBlocks !== undefined) {
    extra = { selfDualBlocks: selfDual.blocks };
  }
  const matching = [...blocks.map((block) => linearMatchingBlock(block, mu)), ...selfDual.matching];
  return Object.freeze({
    parameter: Object.freeze({ ...parameter, ...extra, multiplier: mu, cycles: blocks }),
    multiplier: mu,
    selfDualUnipotentOrbit: selfDual.unipotentOrbit,
    elements: Object.freeze([...elements, ...selfDual.elements]),
    conditions: Object.freeze([...nonSelfDualCycleConditions(blocks, mu), ...selfDual.conditions]),
    matching: Object.freeze(matching),
  });
}

/** Construct arbitrary-rank mixed expressions with repeated non-self-dual eigenvalue orbits. */
export function semisimpleSymplecticCycleData(
  context: SignedCycleContext,
  parameter: SymplecticSemisimpleCycleParameter,
  maximumTerms: number,
): ConstrainedExpressionData<SymplecticSemisimpleCycleParameter> {
  const data = symplecticSemisimpleClassData(
    context.frame,
    context.group.semisimpleRank,
    parameter,
  );
  return cycleExpressionData(context, data, (target) =>
    signedBlockMatches(data.matching, target, maximumTerms),
  );
}
