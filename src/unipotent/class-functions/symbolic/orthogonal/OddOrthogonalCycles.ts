import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type {
  ConstrainedExpressionData,
  OddOrthogonalRegularCycleParameter,
  OddOrthogonalJordanParameter,
} from '../ConstrainedExpressionTypes.js';
import type { SignedCycleContext } from '../signed-cycles/SignedCycleData.js';
import { signedCycleFrame } from '../signed-cycles/SignedCycleFrame.js';
import { oddOrthogonalJordanData } from './OddOrthogonalJordanCycles.js';
import { regularOrthogonalCycles, regularOrthogonalData } from './RegularOrthogonalCycles.js';

/** Certify the natural SO_(2n+1) lattice before building a torus or a class catalog. */
export function oddOrthogonalDomain(
  input: RootDatum | RootDatumCoset,
): Omit<SignedCycleContext, 'torus'> {
  if (input instanceof RootDatumCoset) {
    return { group: input.W, coset: input, frame: signedCycleFrame(input.W, input, 'B') };
  }
  return { group: input, frame: signedCycleFrame(input, undefined, 'B') };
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
  const cycles = regularOrthogonalCycles(parameter);
  let components: 1n | 2n = 1n;
  if (parameter.minusOne !== 'absent') {
    components = 2n;
  }
  return regularOrthogonalData(
    context,
    Object.freeze({
      kind: 'odd-orthogonal',
      stratum: 'regular-cycles',
      cycles,
      minusOne: parameter.minusOne,
    }),
    components,
    maximumTerms,
  );
}
