import {
  CyclotomicHalfPolynomial as Polynomial,
  type CyclotomicHalfInput,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { triangularCorrection } from '../elliptic/SpinGreenSeries.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import { matchesReference, seed, triangularTargets } from '../elliptic/TriangularTargets.js';
import {
  semisimpleAssignments,
  transportedCycles,
  twoBlockAssignment,
} from '../paired/PairedIntersection.js';
import { targetProduct } from '../paired/PairedSpinGreen.js';
import { spinTermCounter, type SpinLift } from '../spin/SpinEvaluation.js';
import type { PairedSpinPrimary } from '../paired/PairedSpinTypes.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinPrimary } from '../signed/SignedSpinTypes.js';
import type { QuadraticSpinReference } from './CuspidalSpinCharacter.js';
import type { QuadraticSpinSeriesPoint } from './QuadraticSpinSeries.js';
import type { QuadraticSpinSum } from './QuadraticSpinSum.js';

type Ratio = (cycles: Bipartition) => CyclotomicHalfInput;
const one = new Polynomial([1]);
const zero = new Polynomial([]);

// Each cycle has one scalar of order dividing q^j−τ. Subtract the
// exponent of the scalar at the lengthened reference before taking parity.
function scalarRatio(
  orders: readonly bigint[],
  primaries: readonly PairedSpinPrimary[],
  referenceSign: Sign,
): Sign {
  let exponent = 0n;
  for (const { block, phase } of primaries) {
    const order = orders[block];
    exponent += phase.mul(order).toBigInt();
    if (referenceSign === -1) {
      exponent -= order / 2n;
    }
  }
  if (exponent % 2n === 0n) {
    return 1;
  }
  return -1;
}

function transportedSign(
  point: QuadraticSpinSeriesPoint,
  primary: readonly SignedSpinPrimary[],
  cycles: Bipartition,
  primaries: readonly PairedSpinPrimary[],
  rank: number,
  referenceOnly: boolean,
): Sign {
  if (point.transportTuple !== undefined) {
    return checkedSign(
      point.transportTuple(Object.freeze({ cycles, primaries })),
      'Tuple transport',
    );
  }
  if (point.transport === undefined) {
    if (referenceOnly && point.complete !== undefined) {
      // Same semisimple lift and same ordered two-blocks as x_m.
      return 1;
    }
    throw new RangeError('Supply the transported source sign for the local Green ratio');
  }
  const mark = checkedSign(point.transport, 'Local transport');
  // In §24.7 the common rank-one mark on a free dual pair already
  // includes the comparison with the twisted reference column.
  if (rank === 1 && cycles[1].length === 1 && !('eigenvalue' in primary[primaries[0].primary])) {
    return -mark as Sign;
  }
  return mark;
}

/** Compute (24.10) in the same frame at the point and its lengthened reference. */
export function localRatios(
  ordinary: QuadraticSpinSum,
  reference: QuadraticSpinReference,
  rank: number,
  vector: SpinLift,
  point: QuadraticSpinSeriesPoint,
  limit: number,
): Ratio | undefined {
  const { primary } = vector;
  if (matchesReference(primary, reference)) {
    return () => one;
  }
  const d = ordinary.symbol.defect;
  const large = seed(d);
  const small = seed(d - 1);
  let positive = large,
    negative = small;
  if (large.space.eigenvalue === -1) {
    positive = small;
    negative = large;
  }
  const field = { q: ordinary.fieldSize };
  const count = spinTermCounter(
    limit,
    'Triangular Spin flags and scalar assignments exceed maximumTerms',
  );

  const local = triangularTargets(vector, large, small, point.complete?.bind(point), count);
  if (local === undefined) {
    return;
  }
  const { targets, referenceOnly } = local;
  if (rank >= 2 && point.localRatio !== undefined) {
    return point.localRatio.bind(point);
  }

  return (cycles) => {
    const slots = orbits(cycles);
    const assignment = twoBlockAssignment(
      field,
      ordinary.dimension,
      slots,
      positive.size,
      negative.size,
    );
    const orders = assignment.blocks.map((b) => b.field.q - BigInt(b.sign));
    // The only reference tuple puts every cycle on T_d. Its unique
    // flag and trivial Springer label leave just σ_d and the scalar.
    const correction = triangularCorrection(d, rank, cycles);
    let value = zero;
    for (const primaries of semisimpleAssignments(assignment, primary, count)) {
      const returns = transportedCycles(assignment, primary, primaries);
      const product = targetProduct(targets, returns, undefined);
      if (!product.isZero) {
        const sign = transportedSign(point, primary, cycles, primaries, rank, referenceOnly);
        const theta = scalarRatio(orders, primaries, large.space.eigenvalue);
        value = value.add(product.scale(sign * theta * correction));
      }
    }
    return value;
  };
}
