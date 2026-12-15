import type { SymbolicElement, SymbolicClassCondition } from '../SymbolicElementTypes.js';
import { symbolicConstant } from '../SymbolicElements.js';
import { evenJordanForm } from './EvenOrthogonalJordanLabels.js';
import { orthogonalMatchingBlock } from './OrthogonalBlockGreen.js';
import { normalizedLinearBlocks, linearMatchingBlock } from '../signed-cycles/LinearBlocks.js';
import {
  cycleExpressionData,
  type SignedCycleContext,
  nonSelfDualCycleConditions,
} from '../signed-cycles/SignedCycleData.js';
import {
  signedBlockMatches,
  type SignedMatchingBlock,
} from '../signed-cycles/SignedBlockMatching.js';
import type { ConstrainedExpressionData } from '../ConstrainedExpressionTypes.js';
import type { EvenOrthogonalJordanParameter } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { characteristicTwoBlock, type CharacteristicTwoBlock } from './CharacteristicTwoBlocks.js';
import type { EvenOrthogonalCharacteristicTwoParameter } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';

/**
 * Characteristic-two matching uses the Dickson parity of the natural signed permutations.
 * The single fixed SO block remains connected and retains its individual label.
 */
export interface CharacteristicTwoClassData {
  readonly parameter: EvenOrthogonalCharacteristicTwoParameter;
  readonly block: CharacteristicTwoBlock | undefined;
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly matching: readonly SignedMatchingBlock[];
}

/** Validate a supplied connected SO class without constructing any torus or Green value. */
export function characteristicTwoClassData(
  parameter: EvenOrthogonalJordanParameter,
  rank: number,
  form: 'split' | 'nonsplit',
): CharacteristicTwoClassData {
  const unit = symbolicConstant(1);
  if (parameter.characteristic !== 2 || parameter.minusOne !== undefined) {
    throw new RangeError('Select characteristic-two SO labels with one fixed space');
  }
  let block: CharacteristicTwoBlock | undefined;
  if (parameter.plusOne !== undefined) {
    block = characteristicTwoBlock(
      parameter.plusOne.rank,
      parameter.plusOne.form,
      parameter.plusOne.unipotentLabel,
    );
  }
  const linear = normalizedLinearBlocks(parameter, rank - (block?.info.rank ?? 0), unit);
  if (evenJordanForm(linear.blocks, block?.info) !== form) {
    throw new RangeError('The class Witt signs must give the ambient SO form');
  }
  const orientation = parameter.orientation;
  if (block !== undefined && orientation !== block.orientation) {
    throw new RangeError('The connected fixed label must determine the SO orientation');
  }
  if (block === undefined && orientation !== 'even' && orientation !== 'odd') {
    throw new RangeError('Choose an SO orientation without fixed space');
  }
  const matching: SignedMatchingBlock[] = linear.blocks.map((b) => linearMatchingBlock(b, unit));
  let fixed: Pick<EvenOrthogonalCharacteristicTwoParameter, 'plusOne'> = {};
  if (block !== undefined) {
    fixed = {
      plusOne: {
        rank: block.info.rank,
        form: block.info.form,
        unipotentLabel: block.info.unipotentLabel,
      },
    };
    matching.push(orthogonalMatchingBlock(block, 1));
  }
  const marked: EvenOrthogonalCharacteristicTwoParameter = Object.freeze({
    kind: 'even-orthogonal',
    stratum: 'semisimple-cycles',
    characteristic: 2,
    cycles: linear.blocks,
    ...fixed,
    orientation,
  });
  return Object.freeze({
    parameter: marked,
    block,
    elements: linear.elements,
    matching: Object.freeze(matching),
    conditions: Object.freeze([
      { kind: 'characteristic-is', prime: 2 } as const,
      ...nonSelfDualCycleConditions(linear.blocks, unit),
    ]),
  });
}

/** Evaluate the exact Green sum using the same pure class translation. */
export function characteristicTwoOrthogonalData(
  context: SignedCycleContext & { readonly form: 'split' | 'nonsplit' },
  parameter: EvenOrthogonalJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<EvenOrthogonalCharacteristicTwoParameter> {
  const data = characteristicTwoClassData(parameter, context.frame.weights.length, context.form);
  return cycleExpressionData(
    context,
    {
      parameter: data.parameter,
      multiplier: symbolicConstant(1),
      elements: data.elements,
      conditions: data.conditions,
    },
    (target) => signedBlockMatches(data.matching, target, maximumTerms, data.parameter.orientation),
  );
}
