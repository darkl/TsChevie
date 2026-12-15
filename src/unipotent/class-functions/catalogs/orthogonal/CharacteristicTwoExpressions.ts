import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../symbolic/SymbolicElementTypes.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { evenOrthogonalDomain } from '../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import {
  normalizedLinearBlocks,
  linearMatchingBlock,
} from '../../symbolic/signed-cycles/LinearBlocks.js';
import {
  cycleExpressionData,
  nonSelfDualCycleConditions,
} from '../../symbolic/signed-cycles/SignedCycleData.js';
import {
  signedBlockMatches,
  type SignedMatchingBlock,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { ConstrainedExpressionData } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { EvenOrthogonalJordanParameter } from '../EvenOrthogonalJordanTypes.js';
import { characteristicTwoBlock, characteristicTwoGreen } from './CharacteristicTwoBlocks.js';
import type { EvenOrthogonalCharacteristicTwoParameter } from './CharacteristicTwoTypes.js';
/** Characteristic-two matching uses the Dickson parity of the natural signed permutations.
 * The single fixed SO block remains connected; no component sum fuses its labels. */
export interface CharacteristicTwoClassData {
  readonly context: ReturnType<typeof evenOrthogonalDomain>;
  readonly parameter: EvenOrthogonalCharacteristicTwoParameter;
  readonly block: ReturnType<typeof characteristicTwoBlock> | undefined;
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly matching: readonly SignedMatchingBlock[];
}

/** Validate a supplied connected SO class without constructing any torus or Green value. */
export function characteristicTwoClassData(
  input: RootDatum | RootDatumCoset,
  parameter: EvenOrthogonalJordanParameter,
): CharacteristicTwoClassData {
  const context = evenOrthogonalDomain(input),
    unit = symbolicConstant(1);
  if (parameter.characteristic !== 2 || parameter.minusOne !== undefined) {
    throw new RangeError('Select characteristic-two SO labels with one fixed space');
  }
  let block: ReturnType<typeof characteristicTwoBlock> | undefined;
  if (parameter.plusOne !== undefined) {
    block = characteristicTwoBlock(
      parameter.plusOne.rank,
      parameter.plusOne.form,
      parameter.plusOne.unipotentLabel,
    );
  }
  const linear = normalizedLinearBlocks(
    parameter,
    context.frame.weights.length - (block?.info.rank ?? 0),
    unit,
  );
  const sign =
    linear.blocks.reduce((v, b) => v * b.sign ** b.multiplicity, 1) *
    (1 - 2 * Number(block?.info.form === 'nonsplit'));
  if (sign !== 1 - 2 * Number(context.form === 'nonsplit')) {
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
    const selected = block;
    fixed = {
      plusOne: {
        rank: block.info.rank,
        form: block.info.form,
        unipotentLabel: block.info.unipotentLabel,
      },
    };
    matching.push({
      capacity: block.info.rank,
      phases: Object.freeze([unit]),
      requiredSign: (1 - 2 * Number(block.info.form === 'nonsplit')) as 1 | -1,
      relativeCycle: (c) => c,
      greenValue: (cycles) => ({
        direct: characteristicTwoGreen(selected, cycles, false),
        reversed: characteristicTwoGreen(selected, cycles, true),
      }),
    });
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
    context,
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
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: EvenOrthogonalJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<EvenOrthogonalCharacteristicTwoParameter> {
  const data = characteristicTwoClassData(input, parameter);
  return cycleExpressionData(
    { ...data.context, torus: subspets(input, [], word) },
    {
      parameter: data.parameter,
      multiplier: symbolicConstant(1),
      elements: data.elements,
      conditions: data.conditions,
    },
    (target) => signedBlockMatches(data.matching, target, maximumTerms, data.parameter.orientation),
  );
}
