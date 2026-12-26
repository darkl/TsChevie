import type { EvenOrthogonalJordanParameter } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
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
import {
  evenJordanLabels,
  evenJordanLinearRank,
  evenJordanSelection,
} from './EvenOrthogonalJordanLabels.js';
import {
  orthogonalParameters,
  orthogonalSelections,
  type OrthogonalBlockChoice,
} from './OrthogonalBlockClasses.js';
import { orthogonalMatchingBlock } from './OrthogonalBlockGreen.js';

const unit = symbolicConstant(1);

type JordanParameter = OddOrthogonalJordanParameter | EvenOrthogonalJordanParameter;

function linearData(parameter: JordanParameter, remaining: number) {
  if ('multiplier' in parameter || 'selfDualBlocks' in parameter) {
    throw new RangeError('SO uses separate +1 and −1 spaces with multiplier one');
  }
  return normalizedLinearBlocks(parameter, remaining, unit);
}

function jordanExpression<P extends JordanParameter>(
  context: SignedCycleContext,
  parameter: P,
  linear: ReturnType<typeof normalizedLinearBlocks>,
  plus: OrthogonalBlockChoice | undefined,
  minus: OrthogonalBlockChoice | undefined,
  maximumTerms: number,
): ConstrainedExpressionData<P> {
  const matching = linear.blocks.map((block) => linearMatchingBlock(block, unit));
  if (plus !== undefined && plus.orbit.rank > 0) {
    matching.push(orthogonalMatchingBlock(plus, 1));
  }
  if (minus !== undefined) {
    matching.push(orthogonalMatchingBlock(minus, -1));
  }
  let orientation: EvenOrthogonalJordanParameter['orientation'] | undefined;
  if (parameter.kind === 'even-orthogonal') {
    orientation = parameter.orientation;
  }

  return cycleExpressionData(
    context,
    {
      parameter,
      multiplier: unit,
      elements: linear.elements,
      conditions: Object.freeze([
        Object.freeze({ kind: 'characteristic-not' as const, prime: 2 }),
        ...nonSelfDualCycleConditions(linear.blocks, unit),
      ]),
    },
    (target) => signedBlockMatches(matching, target, maximumTerms, orientation),
  );
}

/** The odd +1 space compensates either determinant without changing its connected label. */
export function oddOrthogonalJordanData(
  context: SignedCycleContext,
  parameter: OddOrthogonalJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<OddOrthogonalJordanParameter> {
  const { marked, linear, plus, minus } = oddOrthogonalJordanClass(
    context.group.semisimpleRank,
    parameter,
  );
  return jordanExpression(context, marked, linear, plus, minus, maximumTerms);
}

/** Resolve the native odd SO labels and the free primaries before allocating tori. */
export function oddOrthogonalJordanClass(rank: number, parameter: OddOrthogonalJordanParameter) {
  const { positive, negative } = orthogonalSelections(rank, parameter.plusOne, parameter.minusOne);
  const remaining = rank - positive.orbit.rank - (negative?.orbit.rank ?? 0);
  const linear = linearData(parameter, remaining);
  const marked = Object.freeze({
    kind: 'odd-orthogonal' as const,
    stratum: 'semisimple-cycles' as const,
    cycles: linear.blocks,
    ...orthogonalParameters(positive, negative),
  });
  return { marked, linear, plus: positive, minus: negative };
}

/** Resolve the connected labels and orientation independently of a torus match. */
export function evenOrthogonalJordanClass(
  rank: number,
  form: 'split' | 'nonsplit',
  parameter: EvenOrthogonalJordanParameter,
) {
  const remaining = evenJordanLinearRank(rank, parameter);
  const linear = linearData(parameter, remaining);
  const { plus, minus, orientation } = evenJordanSelection(parameter, linear.blocks, form);
  const { chosen } = evenJordanLabels(plus, minus, orientation);
  const marked = Object.freeze({
    kind: 'even-orthogonal' as const,
    stratum: 'semisimple-cycles' as const,
    cycles: linear.blocks,
    ...chosen,
    orientation,
  });
  return { marked, linear, plus, minus };
}

/**
 * In even SO the inversion parity of the torus frame and the linear
 * phases determines the residual parity on the occupied ±1 spaces.
 * Both native labels are measured from the direct local transport.
 */
export function evenOrthogonalJordanData(
  context: SignedCycleContext & { readonly form: 'split' | 'nonsplit' },
  parameter: EvenOrthogonalJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<EvenOrthogonalJordanParameter> {
  const { marked, linear, plus, minus } = evenOrthogonalJordanClass(
    context.frame.weights.length,
    context.form,
    parameter,
  );
  return jordanExpression(context, marked, linear, plus, minus, maximumTerms);
}
