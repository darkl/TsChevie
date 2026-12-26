import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import { positiveSpinColumn } from '../elliptic/SpinGreenSeries.js';
import { charge, seed, triangularTargets } from '../elliptic/TriangularTargets.js';
import {
  pairedLifts,
  semisimpleAssignments,
  transportedCycles,
  twoBlockAssignment,
} from '../paired/PairedIntersection.js';
import { pairedTargets, targetProduct, transportSign } from '../paired/PairedSpinGreen.js';
import type { PairedSpinFlag, PairedSpinTransport } from '../paired/PairedSpinTypes.js';
import { scalarRatio } from '../quadratic/QuadraticIntersections.js';
import { checkedSign, supported } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { spinTermCounter, type SpinLift } from '../spin/SpinEvaluation.js';
import { spinTrace } from '../spin/SpinTrace.js';
import type {
  GraphSpinEven,
  GraphSpinPoint,
  GraphSpinPosition,
  GraphSpinTerm,
} from './GraphSpinTypes.js';
import { rootTwo, type GraphSpinExpansion, type GraphSpinWeight } from './GraphSpinWeights.js';

const zero = new Polynomial([]);
type Calibration = (index: number, delta: Sign) => Sign;
type Induce = (weight: GraphSpinWeight) => Polynomial;

// Product of the regular return values g_{q^j}. The phase is pinned
// separately on each return field, also for a nonprime ground field.
function regular(minus: Sign, cycles: Bipartition): Polynomial {
  let size = 0,
    phase = 0;
  for (const j of cycles.flat()) {
    size += j;
    if (minus === -1 && j % 2 !== 0) {
      phase++;
    }
  }
  return new Polynomial([CyclotomicNumber.rootOfUnity(4, phase % 4)], size / 2);
}

function transport(point: GraphSpinPoint, tuple: GraphSpinPosition): PairedSpinTransport {
  if (point.transportTuple !== undefined) {
    return point.transportTuple(Object.freeze(tuple));
  }
  if (tuple.primaries.length === 0) {
    return { sign: 1 };
  }
  if (point.primary.length === 1 && 'eigenvalue' in point.primary[0] && tuple.end !== undefined) {
    return { sign: 1, positiveFamily: tuple.end, negativeFamily: tuple.end };
  }
  return { sign: checkedSign(point.transport, 'Transport of the regular tuple') };
}

interface Intersection {
  readonly q: bigint;
  readonly vector: SpinLift;
  readonly point: GraphSpinPoint;
  readonly count: () => void;
}

// Apply a single scalar assignment in the *same* transported frame as
// its Green factors. Every return uses the exponent modulo q^j−τ.
function intersection(
  context: Intersection,
  weight: GraphSpinWeight,
  positive: number,
  negative: number,
  evaluate: (
    primaries: GraphSpinPosition['primaries'],
    cycles: readonly Bipartition[],
  ) => Polynomial,
): Polynomial {
  const { q, vector, count } = context;
  const assignment = twoBlockAssignment(
    { q },
    vector.dimension,
    orbits(weight.cycles),
    positive,
    negative,
  );
  const orders = assignment.blocks.map((b) => b.field.q - BigInt(b.sign));
  let sum = zero;
  for (const primaries of semisimpleAssignments(assignment, vector.primary, count)) {
    const cycles = transportedCycles(assignment, vector.primary, primaries);
    sum = sum.add(evaluate(primaries, cycles).scale(scalarRatio(orders, primaries, 1)));
  }
  return sum;
}

function vacuum(context: Intersection, fixed: readonly SignedSpinFixed[]): Induce {
  const { point, vector, count } = context;
  const single = fixed[0];
  if (
    vector.primary.length === 1 &&
    single !== undefined &&
    single.signs.length !== 0 &&
    point.complete === undefined
  ) {
    // An odd chain of square value gives an improper centralizer of
    // square spinor norm. Thus both end contributions coincide.
    const twist = positiveSpinColumn(single.partition);
    return (weight) => {
      let central = 1;
      if (single.eigenvalue === -1) {
        central = vector.minus ** (vector.dimension / 4) * (-1) ** weight.cycles[1].length;
      }
      return twist(weight.cycles).scale(rootTwo.mul(central));
    };
  }
  const targets = pairedTargets(
    vector,
    {
      complete(flag: PairedSpinFlag): { readonly spinor: Sign; readonly family: Sign } {
        if (point.complete === undefined) {
          throw new RangeError(
            'Supply the proper spinor and family of each surviving maximal flag',
          );
        }
        return point.complete(flag);
      },
    },
    count,
  );
  const lifts = ([1, -1] as const).flatMap((end) =>
    pairedLifts(vector, 1, 1, end).map(({ opposite }) => ({ end, opposite })),
  );
  return (weight) =>
    intersection(context, weight, 0, 0, (primaries, cycles) => {
      let sum = zero;
      for (const position of lifts) {
        const mark = transport(point, { ...weight, ...position, primaries });
        sum = sum.add(targetProduct(targets, cycles, mark).scale(transportSign(mark)));
      }
      return sum.scale(rootTwo.div(2));
    });
}

function positiveLine(
  context: Intersection,
  large: Sign,
  index: number,
  calibrate: Calibration,
): Induce {
  const { vector, point, count } = context;
  const big = seed(index, large, 1);
  const small = seed(index - 1, -large as Sign, 1);
  const local = triangularTargets(vector, big, small, point.completeSeed?.bind(point), count);
  if (local === undefined) {
    return () => zero;
  }
  let positive = big.size,
    negative = small.size;
  if (large === -1) {
    [positive, negative] = [negative, positive];
  }
  return (weight) => {
    const value = intersection(context, weight, positive, negative, (primaries, cycles) => {
      const product = targetProduct(local.targets, cycles, undefined);
      if (product.isZero) {
        return zero;
      }
      // Each assignment uses just one residual class, even with two
      // sign spaces. The other assignment translates the seed by −I.
      const mark = transport(point, { ...weight, large, opposite: false, primaries });
      return product.scale(transportSign(mark));
    });
    if (value.isZero) {
      return zero;
    }
    let sign: number = calibrate(index, weight.seedSign);
    if (large === -1) {
      sign *= weight.seedSign;
    }
    return value.scale(BigInt(sign) * 2n ** BigInt(index / 2 - 1)).shift((index ** 3 - index) / 12);
  };
}

/** Evaluate (28.7) in the reflection-even frame with the actual rational marks. */
export function evenGraph(
  q: bigint,
  transform: GraphSpinExpansion,
  vector: SpinLift,
  point: GraphSpinPoint,
  limit: number,
  calibrate: Calibration,
): GraphSpinEven {
  const spinor = checkedSign(point.spinor, 'Transporter spinor sign');
  const fixed = vector.primary.filter((block) => 'eigenvalue' in block);
  if (!supported(vector.primary, 1) || fixed.some((b) => b.signs.includes(-1))) {
    return spinTrace<GraphSpinTerm>(q, 1, []);
  }
  const count = spinTermCounter(limit, 'Graph induction exceeds maximumTerms');
  const context = { q, vector, point, count };
  // The charge is invariant under adding two-blocks. The larger seed
  // has charge −d/2 and the smaller +d/2. This singles out its position.
  const large = fixed.find((block) => charge(block) < 0);
  let index = 0;
  let induce: Induce;
  if (large === undefined) {
    if (fixed.some((block) => charge(block) !== 0)) {
      return spinTrace<GraphSpinTerm>(q, 1, []);
    }
    induce = vacuum(context, fixed);
  } else {
    index = -2 * charge(large);
    if (
      index % 4 !== 0 ||
      fixed.length !== 2 ||
      !fixed.some((block) => charge(block) === index / 2)
    ) {
      return spinTrace<GraphSpinTerm>(q, 1, []);
    }
    induce = positiveLine(context, large.eigenvalue, index, calibrate);
  }
  const terms: GraphSpinTerm[] = [];
  for (const weight of transform.fromSeed(index)) {
    const local = induce(weight);
    if (!local.isZero) {
      const gauss = regular(vector.minus, weight.cycles).scale(spinor);
      const induction = local.mul(gauss);
      // Cancel the two orbit normalizations before multiplying by i.
      const contribution = local.scale(weight.coefficient).mul(gauss);
      terms.push(Object.freeze({ ...weight, induction, contribution }));
    }
  }
  return spinTrace(q, 1, terms);
}
