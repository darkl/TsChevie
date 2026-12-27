import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { sameChains } from '../elliptic/TriangularTargets.js';
import { graphSpinCalibration, primitiveSymbol } from '../graph/GraphSpinCalibration.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { spinLift } from '../spin/SpinEvaluation.js';
import { mixedDifference } from './MixedSpinLocal.js';
import {
  central,
  mixedSeed,
  type MixedOrder,
  type MixedSeed,
  type MixedSeries,
} from './MixedSpinOrder.js';
import { mixedOrdinary } from './MixedSpinOrdinary.js';
import type { MixedSpinTest } from './MixedSpinTypes.js';
import { mixedExpansion } from './MixedSpinWeights.js';

type Calibrate = (index: number, delta: Sign) => Sign;

// At bu the only phases outside the signed rational polynomials
// are i and √q. Test integrality in the field, including its possible
// half-integral basis, by multiplying the polynomial over Q(i) by
// its conjugate. A repeated factor in this norm does not affect the test.
function integral(value: Polynomial, q: bigint): boolean {
  const { a, b, radicand } = value.evaluate(q);
  const u = a.mul(-2),
    v = a.mul(a).sub(b.mul(b).mul(radicand));
  const x = u.conjugate(),
    y = v.conjugate();
  const coefficients = [u.add(x), v.add(y).add(u.mul(x)), u.mul(y).add(v.mul(x)), v.mul(y)];
  return coefficients.every((c) => c.isRational && c.toRational().denominator === 1n);
}

// The last chain sign is determined by the others. Enumeration in
// binary order therefore gives the ordinary Walsh transform on V.
function passes(numerators: Polynomial[], q: bigint): boolean {
  const n = numerators.length;
  for (let stride = 1; stride < n; stride *= 2) {
    for (let j = 0; j < n; j += 2 * stride) {
      for (let k = j; k < j + stride; k++) {
        const a = numerators[k],
          b = numerators[k + stride];
        numerators[k] = a.add(b);
        numerators[k + stride] = a.add(b.scale(-1));
      }
    }
  }
  const scale = new Rational(1n, 2n * BigInt(n));
  return numerators.every((x) => integral(x.scale(scale), q));
}

function testingOrder(order: MixedOrder, d: number, delta: Sign): MixedOrder {
  const symbol = primitiveSymbol(d, delta);
  const k = order.core;
  const partition = Array.from({ length: k }, (_, i) => k - i);
  const freeFactors = [];
  if (k > 0) {
    freeFactors.push({ ...order.domain.freeFactors[0], partition });
  }
  const dimension = d * d + k * (k + 1);
  const domain = { ...order.domain, blocks: [], rankSign: 1 as const, dimension, freeFactors };
  return { ...order, symbol, delta, domain, relativeRank: 0, quotient: [[], []] };
}

function primaries(
  lengths: readonly number[],
  eigenvalues: readonly Sign[],
): readonly SignedSpinFixed[] {
  const primary: SignedSpinFixed[] = [];
  for (const eigenvalue of [1, -1] as const) {
    const shape = lengths.filter((_, j) => eigenvalues[j] === eigenvalue).sort((a, b) => b - a);
    if (shape.length !== 0) {
      const signs = Array<Sign>(new Set(shape).size).fill(1);
      primary.push(
        Object.freeze({ eigenvalue, partition: Object.freeze(shape), signs: Object.freeze(signs) }),
      );
    }
  }
  return Object.freeze(primary);
}

export interface ChainEntry extends MixedSpinTest {
  readonly mark: Sign | undefined;
}

// Each common length has two individual chains. Interchanging them
// contributes κ(2), including when the other lengths are unchanged.
function startingMark(
  order: MixedSeries,
  start: MixedSeed,
  primary: readonly SignedSpinFixed[],
  signs: readonly Sign[],
): Sign | undefined {
  const { big, small } = start;
  let large = big.space.eigenvalue;
  if (!order.odd && primary.some((p) => p.eigenvalue === -1 && sameChains(p, big.space))) {
    large = -1;
  }
  for (const space of [big.space, small.space]) {
    let side = large;
    if (space === small.space) {
      side = -large as Sign;
    }
    const actual = primary.find((p) => p.eigenvalue === side);
    if (actual === undefined) {
      if (space.partition.length !== 0) {
        return;
      }
    } else if (!sameChains(space, actual)) {
      return;
    }
  }
  const swaps = signs.slice(0, big.space.partition.length).filter((s) => s !== large).length;
  let mark = order.two ** swaps;
  if (!order.odd && large === -1) {
    mark *= central(order, order.symbol.rank, order.delta);
  }
  return mark as Sign;
}

/** Enumerate all even products of chain negations in (30.6), keeping the repeated positions. */
export function* chainSubgroup(
  order: MixedSeries,
  index: number,
  delta: Sign,
): Generator<ChainEntry, void, undefined> {
  const start = mixedSeed(order, index);
  const lengths = Object.freeze([...start.big.space.partition, ...start.small.space.partition]);
  const size = 2 ** (lengths.length - 1);
  if (size > order.domain.maximumTerms) {
    throw new RangeError('Mixed chain subgroup exceeds maximumTerms');
  }
  for (let i = 0; i < size; i++) {
    let bits = i,
      parity: Sign = 1;
    const eigenvalues: Sign[] = [];
    for (let j = 1; j < lengths.length; j++) {
      let sign: Sign = 1;
      if (bits % 2 !== 0) {
        sign = -1;
        parity = -parity as Sign;
      }
      eigenvalues.push(sign);
      bits = Math.floor(bits / 2);
    }
    eigenvalues.push(parity);
    const primary = primaries(lengths, eigenvalues);
    const mark = startingMark(order, start, primary, eigenvalues);
    yield Object.freeze({
      index,
      seedSign: delta,
      lengths,
      eigenvalues: Object.freeze(eigenvalues),
      primary,
      starting: mark !== undefined,
      mark,
    });
  }
}

function test(order: MixedOrder, index: number, delta: Sign, calibrate: Calibrate): Sign {
  const {
    calibrationPoint,
    domain: {
      field: { q },
      dimension,
    },
  } = order;
  if (calibrationPoint === undefined) {
    throw new RangeError(
      'Supply the native SO columns and frame marks on the chain subgroup via calibrationPoint',
    );
  }
  const words = mixedExpansion(order);
  const [empty] = words(index);
  const candidate = mixedSeed(order, index).scale.scale(empty.coefficient);
  const ordinary = mixedOrdinary(order);
  const positive: Polynomial[] = [],
    negative: Polynomial[] = [];
  for (const request of chainSubgroup(order, index, delta)) {
    const { column, ...marks } = calibrationPoint(request);
    const point = {
      ...marks,
      primary: request.primary,
      spinor: marks.spinor ?? 1,
      lift: 1 as const,
    };
    const vector = spinLift(point, q, dimension);
    const [sum] = ordinary(vector, column);
    if (request.mark !== undefined) {
      positive.push(sum.add(candidate.scale(request.mark)));
      negative.push(sum.add(candidate.scale(-request.mark)));
    } else {
      // On the complement the new line vanishes. Only smaller
      // starting indices can enter, even with repeated lengths.
      const earlier = mixedDifference(order, words, point, vector, calibrate);
      const common = sum.add(earlier.difference);
      positive.push(common);
      negative.push(common);
    }
  }
  return chainSign(q, positive, negative);
}

/** Apply (30.6) to the two candidate numerators in binary order. The transform consumes the arrays. */
export function chainSign(q: bigint, positive: Polynomial[], negative: Polynomial[]): Sign {
  const plus = passes(positive, q),
    minus = passes(negative, q);
  if (plus === minus) {
    throw new RangeError(
      'The supplied native columns and frame marks do not separate the two primitive signs',
    );
  }
  if (plus) {
    return 1;
  }
  return -1;
}

/** Fix each later exterior line by (30.6), recursively reusing every smaller sign. */
export function mixedCalibration(order: MixedOrder): Calibrate {
  const cache = new Map<string, Sign>();
  function sign(index: number, delta: Sign): Sign {
    if (index === order.firstIndex) {
      return 1;
    }
    const key = index + ':' + delta;
    const prior = cache.get(key);
    if (prior !== undefined) {
      return prior;
    }
    let chosen: Sign;
    if (!order.odd && order.core === 0) {
      chosen = graphSpinCalibration(
        order.domain.field.q,
        index,
        delta,
        order.domain.maximumTerms,
      ).sign;
    } else {
      chosen = test(testingOrder(order, index, delta), index, delta, sign);
    }
    cache.set(key, chosen);
    return chosen;
  }
  return sign;
}
