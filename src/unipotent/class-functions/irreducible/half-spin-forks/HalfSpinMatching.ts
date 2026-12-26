import { halfSpinPair } from '../half-spin/HalfSpinSeries.js';
import type { HalfSpinPoint } from '../half-spin/HalfSpinTypes.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import {
  forkBranching,
  forkWeights,
  type HalfSpinBranching,
  type HalfSpinForkWeight,
} from './HalfSpinBranching.js';
import { forkFrame, forkSum, type ForkDatum } from './HalfSpinForkTori.js';
import type { HalfSpinForkTrace, HalfSpinMatching } from './HalfSpinForkTypes.js';
import { forkDifference } from './HalfSpinRefinement.js';

/** Construct the ordinary torus sum and the ordered extension on either rational form of the dual slots. */
export function matchingSeries<S extends Sign>(
  data: ForkDatum & { readonly coveringSign: S },
  scalarExtension?: Sign,
): HalfSpinMatching<S> {
  const { a, dualLift, partition, minus, limit, quotient, fork } = data;
  let scalar: Sign = 1;
  if (a === 0) {
    scalar = dualLift;
  }
  const extension = checkedSign(scalarExtension ?? scalar, 'Scalar extension');
  if (a === 0 && extension !== dualLift) {
    throw new RangeError('Without a residual group the scalar extension is fixed by the dual lift');
  }

  const { frame, logarithm } = forkFrame(data);

  let sum: FaithfulSpinCharacter | undefined;
  let lower: HalfSpinBranching | undefined;
  let cache: readonly HalfSpinForkWeight[] | undefined;
  function ordinary(): FaithfulSpinCharacter {
    return (sum ??= forkSum(data, frame));
  }
  function branching(): HalfSpinBranching {
    return (lower ??= forkBranching(data.r / 2, minus, limit, data.coveringSign));
  }
  function weights(): readonly HalfSpinForkWeight[] {
    return (cache ??= forkWeights(partition, branching(), minus));
  }
  function nonlifting(point: HalfSpinPoint): HalfSpinForkTrace {
    return forkDifference(data, point, extension, weights);
  }

  return {
    rank: frame.rank,
    fieldSize: data.field,
    coveringSign: data.coveringSign,
    quotient,
    logarithm,
    fork,
    get ordinary(): FaithfulSpinCharacter {
      return ordinary();
    },
    get branching(): HalfSpinBranching {
      return branching();
    },
    get weights(): readonly HalfSpinForkWeight[] {
      return weights();
    },
    ...halfSpinPair(ordinary, nonlifting),
  };
}
