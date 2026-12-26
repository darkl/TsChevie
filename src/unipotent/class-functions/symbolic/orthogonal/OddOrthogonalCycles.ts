import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type {
  ConstrainedExpressionData,
  OddOrthogonalRegularCycleParameter,
  OddOrthogonalJordanParameter,
} from '../ConstrainedExpressionTypes.js';
import type { SignedCycleContext } from '../signed-cycles/SignedCycleData.js';
import { signedCycleFrame, type SignedCycleFrame } from '../signed-cycles/SignedCycleFrame.js';
import { oddOrthogonalJordanData } from './OrthogonalJordanCycles.js';
import { regularOrthogonalCycles, regularOrthogonalData } from './RegularOrthogonalCycles.js';

/** Certify the natural SO_(2n+1) lattice before building a torus or a class catalog. */
export function oddOrthogonalDomain(
  input: RootDatum | RootDatumCoset,
): Omit<SignedCycleContext, 'torus' | 'frame'> & { readonly frame: SignedCycleFrame } {
  if (input instanceof RootDatumCoset) {
    return { group: input.W, coset: input, frame: signedCycleFrame(input.W, input, 'B') };
  }
  return { group: input, frame: signedCycleFrame(input, undefined, 'B') };
}

/** On a present −1 plane, inversion can be compensated by −I on the odd +1 space. */
export function oddOrthogonalComponents(
  plane: OddOrthogonalRegularCycleParameter['minusOne'],
): 1n | 2n {
  if (plane === 'absent') {
    return 1n;
  }
  return 2n;
}

/**
 * In type B the short roots are x_i, so x_i = -1 is regular if it occurs
 * just once. Inverting this coordinate fixes the point and gives a second
 * rational component transport. Both connected Green factors are one.
 * The action of Frobenius on that plane still selects its signed one-cycle.
 */
export function oddOrthogonalExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: OddOrthogonalRegularCycleParameter | OddOrthogonalJordanParameter,
  maximumTerms: number,
): ConstrainedExpressionData<OddOrthogonalRegularCycleParameter | OddOrthogonalJordanParameter> {
  const context = { ...oddOrthogonalDomain(input), torus: subspets(input, [], word) };
  if (parameter.stratum === 'semisimple-cycles') {
    return oddOrthogonalJordanData(context, parameter, maximumTerms);
  }
  const { cycles, matching } = regularOrthogonalCycles(parameter, context.frame.weights.length);
  return regularOrthogonalData(
    context,
    Object.freeze({
      kind: 'odd-orthogonal',
      stratum: 'regular-cycles',
      cycles,
      minusOne: parameter.minusOne,
    }),
    matching,
    oddOrthogonalComponents(parameter.minusOne),
    maximumTerms,
  );
}
