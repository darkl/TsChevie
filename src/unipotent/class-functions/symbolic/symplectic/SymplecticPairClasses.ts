import { integerInverse, multiply } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import type {
  SymbolicCentralizerUnipotentClass,
  SymplecticExpressionParameter,
} from '../ConstrainedExpressionTypes.js';
import { expressionKey, elementProduct } from '../SymbolicElementArithmetic.js';
import { symbolicConstant } from '../SymbolicElements.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import type { SymbolicElementNormalizer } from '../SymbolicRelations.js';
import type { SignedCycleFrame } from '../signed-cycles/SignedCycleFrame.js';

/** Pure class data; the shared signed-cycle Green solver consumes regularAt. */
export interface SymplecticPairClassData {
  readonly connectedCentralizer: RootDatumSubcoset;
  readonly centralizerUnipotentClass: SymbolicCentralizerUnipotentClass;
  readonly regularAt: (eigenvalue: SymbolicElement) => boolean;
}

/**
 * Form the long-root A1 pair in the caller's full lattices. A degree-two
 * eigenvalue has F(a)=-a, so the short reflection exchanges the two factors.
 * Exact provider labels retain the coupled quotient and all rational components;
 * rooted partitions select which eigenspace carries regular unipotence.
 * No Green matrix or numerical field is constructed here.
 * @throws RangeError for an unavailable rational label, characteristic or rooted class catalog.
 */
export function symplecticPairClass(
  input: RootDatum | RootDatumCoset,
  frame: SignedCycleFrame,
  parameter: Extract<SymplecticExpressionParameter, { readonly stratum: 'self-dual-pair' }>,
  normalize: SymbolicElementNormalizer,
): SymplecticPairClassData {
  if ('unipotent' in parameter || 'relation' in parameter) {
    throw new RangeError('A self-dual pair selects an exact rational centralizer label');
  }
  let group: RootDatum;
  if (input instanceof RootDatumCoset) {
    group = input.W;
  } else {
    group = input;
  }
  const inverse = integerInverse(frame.weights);
  const roots = multiply(group.roots.slice(0, group.N), inverse);
  const longRoots = [0, 1].map((axis) => {
    const index = roots.findIndex((root) => root[axis] === 2 && root[1 - axis] === 0);
    if (index < 0) {
      throw new RangeError('The certified frame must retain both positive long roots');
    }
    return index;
  });
  let word: readonly number[] = [];
  if (parameter.element.field.degree === 2) {
    word = [frame.rootOrder[1]];
  }
  const C = subspets(input, longRoots, word);
  const uc = unipotentClasses(C, 0);
  const choice = parameter.unipotentClass;
  if (choice !== undefined && choice.characteristic !== 0) {
    throw new RangeError('Distinct self-dual pairs require odd-characteristic rational labels');
  }
  let label = uc.rationalClassNames[0];
  if (choice !== undefined) {
    label = choice.label;
  }
  const column = uc.rationalClassNames.indexOf(label);
  if (column < 0) {
    throw new RangeError(
      'Select a Frobenius-stable rational unipotent label in the connected centralizer',
    );
  }
  const [geometric, component] = uc.rationalClasses[column];
  const factors = uc.typeAClassParameters?.[geometric];
  if (factors === undefined || factors.length !== 2) {
    throw new RangeError('The connected centralizer requires its rooted A1 class catalog');
  }
  const regular = [false, false];
  const centralRoots = multiply(C.W.simpleroots, inverse);
  for (const factor of factors) {
    if (factor.rootIndices.length !== 1) {
      throw new RangeError('Each centralizer factor must have its original rank-one root');
    }
    const root = centralRoots[factor.rootIndices[0]];
    const axis = root.slice(0, 2).findIndex((value) => value !== 0);
    if (axis < 0 || (factor.partition.join(',') !== '1,1' && factor.partition.join(',') !== '2')) {
      throw new RangeError('A rooted A1 class selects identity or regular unipotence');
    }
    regular[axis] = factor.partition.length === 1;
  }
  if (word.length !== 0 && regular[0] !== regular[1]) {
    throw new RangeError('Unipotent selections must be constant on the Frobenius factor cycle');
  }
  const selected = Object.freeze({
    label,
    geometricClassIndex: geometric,
    componentRepresentative: component,
    factorClassParameters: factors,
  });
  const a = expressionKey(normalize(parameter.element).expression);
  const minusA = expressionKey(
    normalize(elementProduct([symbolicConstant(-1), parameter.element])).expression,
  );
  return Object.freeze({
    connectedCentralizer: C,
    centralizerUnipotentClass: selected,
    regularAt(value: SymbolicElement): boolean {
      const key = expressionKey(value.expression);
      if (key === a) {
        return regular[0];
      }
      if (key === minusA) {
        return regular[1];
      }
      throw new RangeError(
        'A centralizer root line must lie on one of the two self-dual eigenspaces',
      );
    },
  });
}
