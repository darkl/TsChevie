import { oddOrthogonalJordanData } from './OddOrthogonalJordanCycles.js';
import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type {
  ConstrainedExpressionData,
  MinusOnePlane,
  OddOrthogonalRegularCycleParameter,
  OddOrthogonalJordanParameter,
  SignedEigenvalueCycle,
} from '../ConstrainedExpressionTypes.js';
import { symbolicConstant } from '../SymbolicElements.js';
import {
  cycleExpressionData,
  nonSelfDualCycleConditions,
  normalizedSignedCycle,
  type SignedCycleContext,
} from '../signed-cycles/SignedCycleData.js';
import { signedCycleFrame } from '../signed-cycles/SignedCycleFrame.js';
import { regularSignedCycleMatches } from '../signed-cycles/SignedCycleMatching.js';

/** Certify the natural SO_(2n+1) lattice before building a torus or a class catalog. */
export function oddOrthogonalDomain(
  input: RootDatum | RootDatumCoset,
): Omit<SignedCycleContext, 'torus'> {
  if (input instanceof RootDatumCoset) {
    return { group: input.W, coset: input, frame: signedCycleFrame(input.W, input, 'B') };
  }
  return { group: input, frame: signedCycleFrame(input, undefined, 'B') };
}

/** The torus on a minus-one plane is SO₂ of order q minus this sign. */
export function minusOnePlaneSign(plane: MinusOnePlane): 1 | -1 | undefined {
  if (plane === 'absent') {
    return undefined;
  }
  if (plane === 'split') {
    return 1;
  }
  if (plane === 'nonsplit') {
    return -1;
  }
  throw new RangeError('Select absent, split or nonsplit for the minus-one plane');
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
  const domain = oddOrthogonalDomain(input);
  if (parameter.stratum === 'semisimple-cycles') {
    return oddOrthogonalJordanData(
      { ...domain, torus: subspets(input, [], word) },
      parameter,
      maximumTerms,
    );
  }
  const sign = minusOnePlaneSign(parameter.minusOne);
  const unit = symbolicConstant(1);
  if (
    parameter.stratum !== 'regular-cycles' ||
    !Array.isArray(parameter.cycles) ||
    'unipotent' in parameter ||
    'unipotentClass' in parameter ||
    'selfDualBlocks' in parameter ||
    'multiplier' in parameter
  ) {
    throw new RangeError('Choose a regular odd orthogonal class with multiplier one');
  }

  const cycles = Object.freeze(
    parameter.cycles.map((cycle: SignedEigenvalueCycle) => {
      if ('multiplicity' in cycle || 'unipotentPartition' in cycle) {
        throw new RangeError(
          'A regular orthogonal cycle has single multiplicity and identity unipotence',
        );
      }
      return normalizedSignedCycle(cycle, unit);
    }),
  );
  let coefficient = ONE;
  const matching = [...cycles];
  if (sign !== undefined) {
    matching.push({ length: 1, sign, element: symbolicConstant(-1) });
    coefficient = ONE.mul(2);
  }
  if (matching.reduce((n, c) => n + c.length, 0) !== domain.group.semisimpleRank) {
    throw new RangeError(
      'The trace cycles and optional minus-one plane must fill the defining rank',
    );
  }

  return cycleExpressionData(
    { ...domain, torus: subspets(input, [], word) },
    {
      parameter: Object.freeze({
        kind: 'odd-orthogonal',
        stratum: 'regular-cycles',
        cycles,
        minusOne: parameter.minusOne,
      }),
      multiplier: unit,
      elements: matching.map((cycle) => cycle.element),
      conditions: Object.freeze([
        Object.freeze({ kind: 'characteristic-not' as const, prime: 2 }),
        ...nonSelfDualCycleConditions(cycles, unit),
      ]),
    },
    (target) =>
      regularSignedCycleMatches(matching, target, unit, maximumTerms).map((point) => ({
        point,
        coefficient,
      })),
  );
}
