import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import type {
  ConstrainedExpressionData,
  EvenOrthogonalRegularCycleParameter,
  OddOrthogonalRegularCycleParameter,
  OrthogonalPlane,
  SignedEigenvalueCycle,
} from '../ConstrainedExpressionTypes.js';
import { symbolicConstant } from '../SymbolicElements.js';
import {
  cycleExpressionData,
  nonSelfDualCycleConditions,
  normalizedSignedCycle,
  type SignedCycleContext,
} from '../signed-cycles/SignedCycleData.js';
import { regularSignedCycleMatches } from '../signed-cycles/SignedCycleMatching.js';

const unit = symbolicConstant(1);

type RegularParameter = EvenOrthogonalRegularCycleParameter | OddOrthogonalRegularCycleParameter;

/** A ±1 plane contributes a torus of order q minus its Witt sign. */
export function planeSign(plane: OrthogonalPlane): 1 | -1 | undefined {
  if (plane === 'absent') {
    return undefined;
  }
  if (plane === 'split') {
    return 1;
  }
  if (plane === 'nonsplit') {
    return -1;
  }
  throw new RangeError('Select absent, split or nonsplit for each orthogonal plane');
}

/** Preserve the supplied representatives and require one copy of each reciprocal orbit. */
export function regularOrthogonalCycles(
  parameter: RegularParameter,
  rank: number,
): {
  readonly cycles: readonly SignedEigenvalueCycle[];
  readonly matching: readonly SignedEigenvalueCycle[];
} {
  if (
    parameter.stratum !== 'regular-cycles' ||
    !Array.isArray(parameter.cycles) ||
    'unipotent' in parameter ||
    'unipotentClass' in parameter ||
    'selfDualBlocks' in parameter ||
    'multiplier' in parameter
  ) {
    throw new RangeError('Choose a regular orthogonal class with multiplier one');
  }
  const cycles = Object.freeze(
    parameter.cycles.map((cycle: SignedEigenvalueCycle) => {
      if (
        cycle === null ||
        typeof cycle !== 'object' ||
        'multiplicity' in cycle ||
        'unipotentPartition' in cycle
      ) {
        throw new RangeError(
          'A regular orthogonal cycle has single multiplicity and identity unipotence',
        );
      }
      return normalizedSignedCycle(cycle, unit);
    }),
  );
  const matching = [...cycles];
  if ('plusOne' in parameter) {
    const sign = planeSign(parameter.plusOne);
    if (sign !== undefined) {
      matching.push({ length: 1, sign, element: unit });
    }
  }
  const minus = planeSign(parameter.minusOne);
  if (minus !== undefined) {
    matching.push({ length: 1, sign: minus, element: symbolicConstant(-1) });
  }
  if (matching.reduce((n, c) => n + c.length, 0) !== rank) {
    throw new RangeError('The trace cycles and orthogonal planes must fill the defining rank');
  }
  return { cycles, matching };
}

/** Match the marked trace cycles together with the centralizer's rational SO₂ factors. */
export function regularOrthogonalData<P extends RegularParameter>(
  context: SignedCycleContext,
  parameter: P,
  matching: readonly SignedEigenvalueCycle[],
  componentGroupOrder: 1n | 2n,
  maximumTerms: number,
  parity?: 'even' | 'odd',
): ConstrainedExpressionData<P> {
  const coefficient = ONE.mul(componentGroupOrder);
  return cycleExpressionData(
    context,
    {
      parameter,
      multiplier: unit,
      elements: matching.map((cycle) => cycle.element),
      conditions: Object.freeze([
        Object.freeze({ kind: 'characteristic-not' as const, prime: 2 }),
        ...nonSelfDualCycleConditions(parameter.cycles, unit),
      ]),
    },
    (target) =>
      regularSignedCycleMatches(matching, target, unit, maximumTerms, parity).map((point) => ({
        point,
        coefficient,
      })),
  );
}
