import {
  CyclotomicHalfPolynomial as Polynomial,
  type CyclotomicHalfInput,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { twoBlockFlags } from '../elliptic/SpinGreenFlags.js';
import {
  triangularCorrection,
  triangularTwist,
  twoBlockTwist,
  type LocalTwist,
} from '../elliptic/SpinGreenSeries.js';
import {
  semisimpleAssignments,
  transportedCycles,
  twoBlockAssignment,
} from '../paired/PairedIntersection.js';
import { targetProduct } from '../paired/PairedSpinGreen.js';
import { spinTermCounter, type SpinLift } from '../spin/SpinEvaluation.js';
import { linearTarget } from '../paired/PairedLinear.js';
import type { PairedSpinPrimary } from '../paired/PairedSpinTypes.js';
import { checkedSign, type QuadraticSigns } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed, SignedSpinPrimary } from '../signed/SignedSpinTypes.js';
import {
  matchesReference,
  sameChains,
  triangularSpace,
  type QuadraticSpinReference,
} from './CuspidalSpinCharacter.js';
import type { QuadraticSpinSeriesPoint } from './QuadraticSpinSeries.js';
import type { QuadraticSpinSum } from './QuadraticSpinSum.js';

type Ratio = (cycles: Bipartition) => CyclotomicHalfInput;
const one = new Polynomial([1]);
const zero = new Polynomial([]);

interface Seed {
  readonly index: number;
  readonly space: SignedSpinFixed;
  readonly size: number;
}

function seed(index: number): Seed {
  return { index, space: triangularSpace(index, 0), size: (index * (index + 1)) / 2 };
}

function charge(block: SignedSpinFixed): number {
  let result = 0;
  for (const length of block.partition) {
    if (length % 4 === 1) {
      result++;
    } else if (length % 4 === 3) {
      result--;
    }
  }
  return result;
}

// The terminal reference is one rational vector class, with its actual
// primitive signs. A simultaneous rescaling on the two spaces is harmless.
function triangularTarget(
  field: QuadraticSigns,
  block: SignedSpinFixed,
  primary: number,
  seed: Seed,
  point: QuadraticSpinSeriesPoint,
  count: () => void,
): LocalTwist {
  const rank = (primaryBlockSize(block) - seed.size) / 4;
  if (rank === 0) {
    return () => one;
  }
  if (point.complete === undefined && sameChains(block, triangularSpace(seed.index, 4 * rank))) {
    // The lengthened chain has one split flag and the trivial Weyl label.
    return triangularTwist(seed.index, rank, () => one);
  }

  function flags(): Polynomial {
    let seen = false;
    return twoBlockFlags(field, primary, block, rank, (columns, residual) => {
      if (
        residual === undefined ||
        !sameChains(residual, seed.space) ||
        residual.signs.some((s) => s !== block.signs[0])
      ) {
        return zero;
      }
      count();
      if (point.complete !== undefined) {
        const frame = Object.freeze({ index: seed.index, primary, columns, residual });
        return one.scale(checkedSign(point.complete(frame), 'Flag completion'));
      }
      // With one surviving model its sign can be included in the
      // transported tuple. Distinct models need their relative signs.
      if (seen) {
        throw new RangeError(
          'Supply the proper completion signs of the surviving triangular flags',
        );
      }
      seen = true;
      return one;
    });
  }

  // In an even space the two faithful systems have the same partition
  // map, fibre dimensions and correction. The common twist ratio factors
  // out of their sum in (17.9), leaving the marked split flag value.
  const twist = twoBlockTwist(block.partition, seed.size, flags);
  return triangularTwist(seed.index, rank, twist);
}

interface Cycle {
  readonly degree: number;
  readonly sign: Sign;
}

function orbits([positive, negative]: Bipartition): Cycle[] {
  return [
    ...positive.map((degree) => ({ degree, sign: 1 as const })),
    ...negative.map((degree) => ({ degree, sign: -1 as const })),
  ];
}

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

  const targets: LocalTwist[] = [];
  let fixed = 0;
  let referenceOnly = true;
  for (const [index, block] of primary.entries()) {
    if (!('eigenvalue' in block)) {
      referenceOnly = false;
      targets.push(linearTarget(block));
      continue;
    }
    fixed++;
    let start = positive;
    if (block.eigenvalue === -1) {
      start = negative;
    }
    const excess = primaryBlockSize(block) - start.size;
    if (excess < 0 || excess % 4 !== 0 || charge(block) !== charge(start.space)) {
      return;
    }
    if (start === small && excess > 0) {
      referenceOnly = false;
    }
    targets.push(triangularTarget(vector, block, index, start, point, count));
  }
  if (fixed !== 2) {
    return;
  }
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
