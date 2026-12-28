import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { regularProduct, rootTwo } from '../elliptic/SpinCycleExpansion.js';
import { positiveSpinColumn, type LocalTwist } from '../elliptic/SpinGreenSeries.js';
import { seed, triangularTargets } from '../elliptic/TriangularTargets.js';
import { pairedLifts } from '../paired/PairedIntersection.js';
import { spinTarget, targetProduct, transportSign } from '../paired/PairedSpinGreen.js';
import type { PairedSpinFlag, PairedSpinTransport } from '../paired/PairedSpinTypes.js';
import type { PairedSourceDomain } from '../paired/PairedDomain.js';
import type { PairedSpinPrimary } from '../paired/PairedSpinTypes.js';
import { pairedWords, type PairedWord } from '../paired/PairedWords.js';
import { checkedSign, spinWeight, supported } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { spinTermCounter, type SpinLift, type SpinLiftShape } from '../spin/SpinEvaluation.js';
import { spinTrace } from '../spin/SpinTrace.js';
import {
  central,
  initialRank,
  mixedSeed,
  type MixedSeries,
  type MixedSeed,
} from './MixedSpinOrder.js';
import type {
  MixedSpinPoint,
  MixedSpinPosition,
  MixedSpinTerm,
  MixedSpinTrace,
  MixedSpinWord,
} from './MixedSpinTypes.js';
import { mixedIndices } from './MixedSpinWeights.js';

const zero = new Polynomial([]);
const one = new Polynomial([1]);

/** Optional local comparisons requested only after the pinned and lengthened
 * reference cases have been exhausted. */
export interface MixedComparisons<P> {
  transportTuple(tuple: MixedSpinPosition<P>): PairedSpinTransport;
  readonly complete: NonNullable<MixedSpinPoint['complete']>;
  /** A diagonal pullback can change the primitive signs of the
   * vacant primary. Complete its flag on the current form. */
  completeVacuum(flag: PairedSpinFlag, block?: SignedSpinFixed): { spinor: Sign; family: Sign };
}

/** Shared numeric and symbolic marks in the prescribed eigenvalue frame. */
export interface MixedMarks<P>
  extends Pick<MixedSpinPoint, 'spinor' | 'transport' | 'complete' | 'completeVacuum'> {
  readonly comparisons?: MixedComparisons<P>;
  transportTuple?(tuple: MixedSpinPosition<P>): PairedSpinTransport;
}

type Assign<P> = (
  positive: number,
  negative: number,
  word: MixedSpinWord,
  count: () => void,
) => Iterable<PairedWord<P>, void, undefined>;

interface Frame<P> {
  readonly order: MixedSeries;
  readonly vector: SpinLiftShape;
  readonly point: MixedMarks<P>;
  readonly assign: Assign<P>;
  readonly pure: boolean;
  readonly count: () => void;
}

type Evaluate = (
  word: MixedSpinWord,
  add: (index: number | undefined, value: Polynomial) => void,
) => void;

/** One coefficient on a marked word, optionally indexed by a determinant monomial. */
export interface MixedComponent extends MixedSpinTerm {
  readonly phaseIndex?: number;
}

interface Position {
  readonly end?: Sign;
  readonly opposite: boolean;
  readonly sign: number;
}

// A central residual position has two possible lifts. With two
// nonempty triangular spaces the conjugate lifts give just one.
function positions<P>(frame: Frame<P>, start: MixedSeed): readonly Position[] {
  const {
    order: {
      domain: { coveringSign },
    },
    vector,
  } = frame;
  if (start.big.size === 0) {
    // The actual lift is already in the common spinor weight.
    const reference = { ...vector, lift: 1 as const };
    return ([1, -1] as const).flatMap((end) =>
      pairedLifts(reference, 1, coveringSign, end).map((p) => ({ ...p, end })),
    );
  }
  const result: Position[] = [{ sign: 1, opposite: false }];
  if (start.small.size === 0 && vector.primary.filter((b) => 'eigenvalue' in b).length === 2) {
    result.push({ opposite: true, sign: coveringSign });
  }
  return result;
}

function transport<P>(
  frame: Frame<P>,
  tuple: MixedSpinPosition<P>,
  reference: boolean,
): PairedSpinTransport {
  const { point, vector } = frame;
  if (point.transportTuple !== undefined) {
    return point.transportTuple(Object.freeze(tuple));
  }
  if (tuple.end !== undefined && vector.primary.length === 1 && 'eigenvalue' in vector.primary[0]) {
    return { sign: 1, positiveFamily: tuple.end, negativeFamily: tuple.end };
  }
  if (point.transport !== undefined) {
    return { sign: checkedSign(point.transport, 'Common mixed transport') };
  }
  if (reference) {
    return { sign: 1 };
  }
  if (point.comparisons !== undefined) {
    return point.comparisons.transportTuple(tuple);
  }
  throw new RangeError('Supply the transported regular sign for each mixed tuple');
}

// The two colours share one Green factor per target primary. A seed
// of dimension zero has a maximal family that depends on the position.
function assignment<P>(
  frame: Frame<P>,
  start: MixedSeed,
  large: Sign,
  sigma: Sign,
): Evaluate | undefined {
  const { order, vector, point, count } = frame;
  const { domain } = order;
  const primitive = (side: Sign): Sign => {
    if (side === -1) {
      return (sigma * domain.coveringSign) as Sign;
    }
    return sigma;
  };
  const first = seed(start.big.index, large, primitive(large));
  const second = seed(start.small.index, -large as Sign, primitive(-large as Sign));
  const empty = new Map<number, (cycles: Bipartition, mark: PairedSpinTransport) => Polynomial>();
  function vacant(block: SignedSpinFixed, index: number): LocalTwist {
    if (block.signs.length !== 0 && block.signs[0] === 1 && point.completeVacuum === undefined) {
      return positiveSpinColumn(block.partition);
    }
    const factor = spinTarget(
      block,
      index,
      vector,
      {
        complete(flag: PairedSpinFlag) {
          if (point.completeVacuum !== undefined) {
            return point.completeVacuum(flag);
          }
          if (point.comparisons === undefined) {
            throw new RangeError('Supply the proper completion and family for the empty seed');
          }
          return point.comparisons.completeVacuum(flag, block);
        },
      },
      count,
    );
    empty.set(index, (cycles, mark) => {
      if (block.eigenvalue === -1) {
        return factor(cycles, mark.negativeFamily);
      }
      return factor(cycles, mark.positiveFamily);
    });
    return () => one;
  }
  const local = triangularTargets(
    vector,
    first,
    second,
    point.complete?.bind(point),
    count,
    vacant,
    point.comparisons?.complete,
  );
  if (local === undefined) {
    return;
  }
  const targets = local.targets.map((target, i) => empty.get(i) ?? target);
  const lifts = positions(frame, start);
  let positive = first.size,
    negative = second.size;
  if (large === -1) {
    [positive, negative] = [negative, positive];
  }
  const sector = order.sector;
  const rank = order.symbol.rank - initialRank(start.index);
  function adjust(value: Polynomial, reflection: number, seedSign: Sign): Polynomial {
    if (sector !== undefined) {
      // At the empty seed all blocks of a volume translate of a
      // unipotent class are negative. Their scalars already contribute
      // the reflection factor, so the chosen end must supply β divided
      // by that factor, just as on the negative triangular assignment.
      const [block] = vector.primary;
      const translatedVacuum =
        start.big.size === 0 &&
        vector.primary.length === 1 &&
        'eigenvalue' in block &&
        block.eigenvalue === -1;
      if (large === -1 || translatedVacuum) {
        return value.scale(sector.beta.mul(reflection));
      }
      return value;
    }
    if (start.big.size === 0) {
      return value.scale(rootTwo.div(2));
    }
    if (!order.odd && large === -1) {
      return value.scale(central(order, initialRank(start.index), seedSign));
    }
    return value;
  }

  return (word, add) => {
    // The product of the inserted block scalars at −1 is ν(w)κ(−1)^l.
    // A square reflection restores the chosen volume character.
    const reflection = order.minus ** rank * (-1) ** word.c[1].length;
    const tuples = frame.assign(positive, negative, word, count);
    for (const tuple of tuples) {
      const { primaries, sourceCycles, coefficient, returns } = tuple;
      for (const { sign, ...position } of lifts) {
        if (
          sector !== undefined &&
          position.end !== undefined &&
          position.end !== sector.end * reflection
        ) {
          continue;
        }
        const mark = transport(
          frame,
          { ...word, ...position, large, primaries, sourceCycles },
          local.referenceOnly && frame.pure,
        );
        const product = targetProduct(targets, returns, mark);
        const value = product.mul(coefficient).scale(sign * transportSign(mark));
        add(tuple.phaseIndex, adjust(value, reflection, word.seedSign));
      }
    }
  };
}

function models<P>(frame: Frame<P>, start: MixedSeed): Evaluate[] {
  const { vector, order } = frame;
  const result: Evaluate[] = [];
  let sigma: Sign = 1;
  if (order.odd) {
    const positive = vector.primary.find((b) => 'eigenvalue' in b && b.eigenvalue === 1);
    if (positive === undefined || !('eigenvalue' in positive)) {
      return [];
    }
    sigma = positive.signs[0];
  }
  const sides: Sign[] = [start.big.space.eigenvalue];
  if (!order.odd && (start.index !== 0 || (order.sector !== undefined && start.big.size > 0))) {
    sides.push(-1);
  }
  for (const side of sides) {
    let pattern = sigma;
    if (order.sector !== undefined) {
      pattern = side;
    }
    const evaluate = assignment(frame, start, side, pattern);
    if (evaluate !== undefined) {
      result.push(evaluate);
    }
  }
  return result;
}

/** Assemble a signed Green expansion from marked scalar assignments, before evaluating q. */
export function mixedTerms<P>(
  order: MixedSeries,
  words: (index: number) => readonly MixedSpinWord[],
  point: MixedMarks<P>,
  vector: SpinLiftShape,
  assign: Assign<P>,
  pure: boolean,
  calibrate: (d: number, delta: Sign) => Sign,
): readonly MixedComponent[] {
  const { coveringSign, maximumTerms } = order.domain;
  const spinor = spinWeight(point.spinor, vector.lift, coveringSign);
  if (
    !supported(vector.primary, coveringSign) ||
    (!order.odd &&
      order.sector === undefined &&
      vector.primary.some((b) => 'eigenvalue' in b && b.signs.includes(-1)))
  ) {
    return [];
  }
  const count = spinTermCounter(maximumTerms, 'Mixed spin induction exceeds maximumTerms');
  const terms: MixedComponent[] = [];
  for (const index of mixedIndices(order)) {
    const start = mixedSeed(order, index);
    const local = models({ order, point, vector, count, assign, pure }, start);
    if (local.length === 0) {
      continue;
    }
    for (const word of words(index)) {
      const sums = new Map<number | undefined, Polynomial>();
      function add(index: number | undefined, value: Polynomial): void {
        sums.set(index, (sums.get(index) ?? zero).add(value));
      }
      for (const evaluate of local) {
        evaluate(word, add);
      }
      for (const [phaseIndex, sum] of sums) {
        if (sum.isZero) {
          continue;
        }
        const sign = spinor * calibrate(index, word.seedSign);
        const scalar = start.scale.scale(sign);
        const gauss = regularProduct(order.minus, word.c).mul(regularProduct(order.minus, word.x));
        const induction = sum.mul(scalar).mul(gauss);
        const contribution = induction.scale(word.coefficient);
        const term = { ...word, induction, contribution };
        if (phaseIndex === undefined) {
          terms.push(Object.freeze(term));
        } else {
          terms.push(Object.freeze({ ...term, phaseIndex }));
        }
      }
    }
  }
  return terms;
}

/** Evaluate the two-colour expansion in the marked vector and covering frames. */
export function mixedDifference(
  order: MixedSeries & { readonly domain: PairedSourceDomain },
  words: (index: number) => readonly MixedSpinWord[],
  point: MixedSpinPoint,
  vector: SpinLift,
  calibrate: (d: number, delta: Sign) => Sign,
): MixedSpinTrace {
  const { domain } = order;
  const assign: Assign<PairedSpinPrimary> = (positive, negative, word, count) =>
    pairedWords(domain, vector, positive, negative, word.x, count, point.cut?.bind(point), word.c);
  const terms = mixedTerms(
    order,
    words,
    point,
    vector,
    assign,
    domain.blocks.length === 0,
    calibrate,
  );
  return spinTrace(domain.field.q, domain.coveringSign, terms);
}
