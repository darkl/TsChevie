import { characteristicTwoOrthogonalData } from './CharacteristicTwoExpressions.js';
import type { EvenOrthogonalJordanParameter } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { evenOrthogonalJordanData } from './OrthogonalJordanCycles.js';
import { equalMatrices, identity, multiply } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type {
  ConstrainedExpressionData,
  EvenOrthogonalLabel,
  EvenOrthogonalRegularCycleParameter,
  OrthogonalPlane,
} from '../ConstrainedExpressionTypes.js';
import type { SignedCycleContext } from '../signed-cycles/SignedCycleData.js';
import { evenOrthogonalFrame, type SignedCycleFrame } from '../signed-cycles/SignedCycleFrame.js';
import {
  planeSign,
  regularOrthogonalCycles,
  regularOrthogonalData,
} from './RegularOrthogonalCycles.js';

type WittForm = Exclude<OrthogonalPlane, 'absent'>;

/** On the natural weights, the normalized nonsplit Frobenius inverts the first pair. */
export function evenOrthogonalDomain(input: RootDatum | RootDatumCoset): Omit<
  SignedCycleContext,
  'torus' | 'frame'
> & {
  readonly form: WittForm;
  readonly frame: SignedCycleFrame;
} {
  if (!(input instanceof RootDatumCoset)) {
    return { group: input, frame: evenOrthogonalFrame(input), form: 'split' };
  }
  const group = input.W;
  const frame = evenOrthogonalFrame(group);
  const action = identity(group.rank);
  let form: WittForm = 'split';
  if (input.order !== 1) {
    action[0][0] = -1;
    form = 'nonsplit';
  }
  if (!equalMatrices(multiply(frame.weights, input.F), multiply(action, frame.weights))) {
    throw new RangeError('Expected a split or nonsplit orthogonal vector Frobenius');
  }
  return { group, coset: input, frame, form };
}

/** A negative primary and an anisotropic plane each reverse the total Witt sign. */
export function evenOrthogonalForm(
  primary: readonly { readonly sign: 1 | -1 }[],
  plusOne: OrthogonalPlane,
  minusOne: OrthogonalPlane,
): WittForm {
  let product = (planeSign(plusOne) ?? 1) * (planeSign(minusOne) ?? 1);
  for (const block of primary) {
    product *= block.sign;
  }
  if (product === 1) {
    return 'split';
  }
  return 'nonsplit';
}

/**
 * Either plane permits an odd inversion fixing the point, so no SO
 * orientation remains. With both planes, reversing both at once gives
 * a second rational component of the determinant-one centralizer.
 */
export function evenOrthogonalLabels(
  plusOne: OrthogonalPlane,
  minusOne: OrthogonalPlane,
): {
  readonly orientations: readonly EvenOrthogonalLabel['orientation'][];
  readonly componentGroupOrder: 1n | 2n;
} {
  if (plusOne === 'absent' && minusOne === 'absent') {
    return { orientations: ['even', 'odd'], componentGroupOrder: 1n };
  }
  if (plusOne !== 'absent' && minusOne !== 'absent') {
    return { orientations: ['unique'], componentGroupOrder: 2n };
  }
  return { orientations: ['unique'], componentGroupOrder: 1n };
}

/** Apply the same rational-label check to trace profiles and marked eigenvalue cycles. */
export function evenOrthogonalComponents(
  form: WittForm,
  primary: readonly { readonly sign: 1 | -1 }[],
  label: EvenOrthogonalLabel,
): 1n | 2n {
  const { plusOne, minusOne, orientation } = label;
  if (evenOrthogonalForm(primary, plusOne, minusOne) !== form) {
    throw new RangeError('The Witt signs must multiply to the ambient SO form');
  }
  const labels = evenOrthogonalLabels(plusOne, minusOne);
  if (!labels.orientations.includes(orientation)) {
    throw new RangeError('The SO orientation must agree with the presence of a ±1 plane');
  }
  return labels.componentGroupOrder;
}

/** Validate a marked regular SO class without choosing a torus or a character. */
export function evenOrthogonalRegularClass(
  rank: number,
  form: WittForm,
  parameter: EvenOrthogonalRegularCycleParameter,
) {
  const { cycles, matching } = regularOrthogonalCycles(parameter, rank);
  const components = evenOrthogonalComponents(form, cycles, parameter);
  const { plusOne, minusOne, orientation } = parameter;
  const marked: EvenOrthogonalRegularCycleParameter = Object.freeze({
    kind: 'even-orthogonal',
    stratum: 'regular-cycles',
    cycles,
    plusOne,
    minusOne,
    orientation,
  });
  return { marked, matching, components };
}

/** Restrict the signed-cycle sum to the indicated rational Witt form and SO orbit. */
export function evenOrthogonalExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: EvenOrthogonalRegularCycleParameter | EvenOrthogonalJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<EvenOrthogonalRegularCycleParameter | EvenOrthogonalJordanParameter> {
  const domain = evenOrthogonalDomain(input);
  if (parameter.stratum === 'semisimple-cycles') {
    const context = { ...domain, torus: subspets(input, [], word) };
    if (parameter.characteristic === 2) {
      return characteristicTwoOrthogonalData(context, parameter, maximumTerms);
    }
    return evenOrthogonalJordanData(context, parameter, maximumTerms);
  }
  const { marked, matching, components } = evenOrthogonalRegularClass(
    domain.frame.weights.length,
    domain.form,
    parameter,
  );
  let parity: 'even' | 'odd' | undefined;
  if (marked.orientation !== 'unique') {
    parity = marked.orientation;
  }
  return regularOrthogonalData(
    { ...domain, torus: subspets(input, [], word) },
    marked,
    matching,
    components,
    maximumTerms,
    parity,
  );
}
