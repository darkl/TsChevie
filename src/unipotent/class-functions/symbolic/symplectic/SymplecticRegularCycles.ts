import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import type {
  ConstrainedExpressionData,
  SymplecticRegularCycle,
  SymplecticRegularCycleParameter,
} from '../ConstrainedExpressionTypes.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import { regularSignedCycleMatches } from '../signed-cycles/SignedCycleMatching.js';
import {
  cycleMultiplier,
  normalizedSignedCycle,
  nonSelfDualCycleConditions,
  cycleExpressionData,
  type SignedCycleContext,
} from '../signed-cycles/SignedCycleData.js';

/** Validate the regular stratum's rank and keep its original orbit ordering. */
function normalizedCycles(
  parameter: SymplecticRegularCycleParameter,
  rank: number,
  mu: SymbolicElement,
): readonly SymplecticRegularCycle[] {
  if ('unipotent' in parameter || 'unipotentClass' in parameter || 'relation' in parameter) {
    throw new RangeError('A regular semisimple class has a torus centralizer');
  }
  if (!Array.isArray(parameter.cycles) || parameter.cycles.length === 0) {
    throw new RangeError('Regular signed cycles must fill the defining rank');
  }
  const cycles = parameter.cycles.map((cycle: SymplecticRegularCycle) =>
    normalizedSignedCycle(cycle, mu),
  );
  if (cycles.reduce((sum, cycle) => sum + cycle.length, 0) !== rank) {
    throw new RangeError('Signed cycle lengths must sum to the defining rank');
  }
  return Object.freeze(cycles);
}

/** Construct the regular coefficient-one Weyl sum using the shared cycle domains and chart. */
export function regularSymplecticCycleData(
  context: SignedCycleContext,
  parameter: SymplecticRegularCycleParameter,
  maximumTerms: number,
): ConstrainedExpressionData {
  const mu = cycleMultiplier(context.frame, parameter.multiplier);
  const cycles = normalizedCycles(parameter, context.group.semisimpleRank, mu);
  return cycleExpressionData(
    context,
    {
      parameter: Object.freeze({ ...parameter, multiplier: mu, cycles }),
      multiplier: mu,
      elements: [...cycles.map((cycle) => cycle.element), mu],
      conditions: nonSelfDualCycleConditions(cycles, mu),
    },
    (target) =>
      regularSignedCycleMatches(cycles, target, mu, maximumTerms).map((point) => ({
        point,
        coefficient: ONE,
      })),
  );
}
