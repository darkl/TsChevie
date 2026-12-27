import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField } from '../../../../algebra/FiniteField.js';
import { Rational } from '../../../../algebra/Rational.js';
import { graphReference, graphResidues, primitiveSymbol } from '../graph/GraphSpinCalibration.js';
import { chainSign, chainSubgroup } from '../mixed/MixedSpinCalibration.js';
import { mixedSeed } from '../mixed/MixedSpinOrder.js';
import type {
  MixedSpinPosition,
  MixedSpinTest,
  MixedSpinTestMarks,
} from '../mixed/MixedSpinTypes.js';
import { mixedExpansion } from '../mixed/MixedSpinWeights.js';
import type { ExchangedSpinStart } from '../spin-packets/PacketAssignments.js';
import type { PairedSpinTransport } from '../paired/PairedSpinTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import {
  packetPoint,
  type PacketVector,
  type SpinFieldResidue,
} from '../spin-packets/PacketShape.js';
import {
  packetPhase,
  type FaithfulSpinPacketTerm,
  type SpinPrimitiveSign,
} from '../spin-packets/PacketTerms.js';
import type { FaithfulGSpinPoint } from '../spin-expressions/FaithfulGSpinCharacter.js';
import { exchangeDifferences } from './ExchangeDifferences.js';
import { exchangeOrdinary } from './ExchangeOrdinary.js';
import {
  exchangeSpectrum,
  type ExchangeSpectrum,
  type SignedSpinPacketPoint,
} from './ExchangeSpectrum.js';

/** Supply the intrinsic subgroup comparisons of (30.6) before choosing a field. */
export interface SpinPrimitiveMarks {
  /** Connected column and proper comparison marks on an ordered product of chain negations. */
  calibrationPoint?(test: MixedSpinTest): MixedSpinTestMarks;
}

interface Comparison extends SpinPrimitiveSign {
  /** The four possible odd field residues distinguish κ(−1) and κ(2). */
  readonly residue: SpinFieldResidue;
  /** Select the unique admissible orientation over a field of this residue. */
  signAt(fieldSize: number | bigint): Sign;
}

/** Reference polynomials for the two numerator congruences of (28.7). */
export interface SpinGraphComparison extends Comparison {
  readonly kind: 'graph';
  /** The ordinary values at y and its unipotent part u, in the κ(2) sector. */
  readonly mixed: Polynomial;
  readonly unipotent: Polynomial;
  /** Signed value of the starting line of index zero at u. */
  readonly evenUnipotent: Polynomial;
}

/** The two numerators at bu are ordinary + lower ± leading. */
export interface SpinChainEntry {
  /** Chain identities remain distinct even when their lengths agree. */
  readonly request: MixedSpinTest;
  /** Native rational columns used for the ordinary sum. */
  readonly column: MixedSpinTestMarks['column'];
  readonly ordinary: Polynomial;
  /** Coefficient of the sign under test, including the swap and central marks. */
  readonly leading: Polynomial;
  /** Contributions from smaller starting indices. Multiply each by its indicated orientation. */
  readonly lower: readonly {
    readonly coefficient: Polynomial;
    readonly comparison?: SpinPrimitiveComparison;
  }[];
}

/** Marked numerators in binary order for the Walsh transform of (30.6). */
export interface SpinChainComparison extends Comparison {
  readonly kind: 'chain';
  readonly entries: readonly SpinChainEntry[];
}

/** An exact primitive sign test with no outstanding subgroup inputs. */
export type SpinPrimitiveComparison = SpinGraphComparison | SpinChainComparison;

function branch(size: number | bigint, residue: SpinFieldResidue) {
  const { q } = finiteField(size, 0);
  if (q % 8n !== BigInt(residue)) {
    throw new RangeError('The primitive comparison requires its marked residue modulo eight');
  }
  return q;
}

// Every eigenvalue of b is ±1. The only nonintegral exponents on these
// arguments have denominator dividing four and packetPhase absorbs them
// using q mod 8. The subgroup has no free character or class positions.
function constant({ coefficient, theta }: FaithfulSpinPacketTerm) {
  if (
    theta.powers.length !== 0 ||
    theta.absoluteGauss === true ||
    theta.attachment !== undefined ||
    theta.sourceSign !== undefined
  ) {
    throw new Error('Unexpected free phase on the chain subgroup');
  }
  return coefficient;
}

function ordinary(spectrum: ExchangeSpectrum, point: FaithfulGSpinPoint) {
  const { sums, substitute } = exchangeOrdinary(spectrum, point);
  let value = new Polynomial([]);
  for (const term of sums[0].terms) {
    const phase = { ...term.theta, powers: term.theta.powers.flatMap(substitute) };
    value = value.add(
      constant(packetPhase(spectrum.residue, phase, Polynomial.of(term.coefficient))),
    );
  }
  return value;
}

function firstDifference(
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  vector: PacketVector,
) {
  return exchangeDifferences(spectrum, point, vector, true)[0];
}

function graph(rule: SpinPrimitiveSign, spectrum: ExchangeSpectrum): SpinGraphComparison {
  const { index, seedSign } = rule;
  const { residue, order } = spectrum;
  const { primary, u } = graphReference(index, seedSign);
  const marks = { spinor: 1, lift: 1 } as const;
  const y = packetPoint(order, { primary, ...marks });
  const point = { primary: [u], ...marks };
  const pure = packetPoint(order, point);
  const mixed = ordinary(spectrum, y.ordinary);
  const unipotent = ordinary(spectrum, pure.ordinary);
  let evenUnipotent = new Polynomial([]);
  for (const term of firstDifference(spectrum, point, pure.vector)) {
    if (term.theta.primitiveSign !== undefined) {
      throw new Error('A unipotent reference has no positive starting line');
    }
    evenUnipotent = evenUnipotent.add(constant(term));
  }
  return Object.freeze({
    ...rule,
    kind: 'graph',
    residue,
    mixed,
    unipotent,
    evenUnipotent,
    signAt(size: number | bigint): Sign {
      return graphResidues(branch(size, residue), index, mixed, unipotent, evenUnipotent).sign;
    },
  });
}

function markedPoint(request: MixedSpinTest, marks: MixedSpinTestMarks): SignedSpinPacketPoint {
  const { transportTuple, cut: _cut, ...frame } = marks;
  const point = { ...frame, primary: request.primary, spinor: marks.spinor ?? 1, lift: 1 as const };
  if (transportTuple === undefined) {
    return point;
  }
  return {
    ...point,
    transportTuple(tuple: MixedSpinPosition<ExchangedSpinStart>): PairedSpinTransport {
      const primaries = tuple.primaries.map(({ block, primary, degree, size }) => {
        const sign = request.primary[primary].eigenvalue;
        const phase = new Rational(1 - sign, 4);
        return { block, primary, degree, size, phase };
      });
      return transportTuple({ ...tuple, primaries });
    },
  };
}

type Prepare = (rule: SpinPrimitiveSign) => SpinPrimitiveComparison;

function chain(
  rule: SpinPrimitiveSign,
  spectrum: ExchangeSpectrum,
  marks: SpinPrimitiveMarks,
  prepare: Prepare,
): SpinChainComparison {
  const { order, residue } = spectrum;
  const { index, seedSign } = rule;
  const { calibrationPoint } = marks;
  if (calibrationPoint === undefined) {
    throw new RangeError('Supply the marked chain subgroup via calibrationPoint');
  }
  const [empty] = mixedExpansion(order)(index);
  const candidate = mixedSeed(order, index).scale.scale(empty.coefficient);
  const entries: SpinChainEntry[] = [];
  for (const request of chainSubgroup(order, index, seedSign)) {
    const native = calibrationPoint(request);
    const point = markedPoint(request, native);
    const target = packetPoint(order, point);
    const sum = ordinary(spectrum, target.ordinary);
    const lower: SpinChainEntry['lower'][number][] = [];
    let leading = new Polynomial([]);
    if (request.mark !== undefined) {
      leading = candidate.scale(request.mark);
    } else {
      for (const term of firstDifference(spectrum, point, target.vector)) {
        const coefficient = constant(term);
        const earlier = term.theta.primitiveSign;
        if (earlier === undefined) {
          lower.push(Object.freeze({ coefficient }));
        } else {
          if (earlier.index >= index) {
            throw new Error('The subgroup comparison requires a strictly smaller starting line');
          }
          lower.push(Object.freeze({ coefficient, comparison: prepare(earlier) }));
        }
      }
    }
    const column = Object.freeze({ ...native.column });
    entries.push(
      Object.freeze({ request, column, ordinary: sum, leading, lower: Object.freeze(lower) }),
    );
  }
  return Object.freeze({
    ...rule,
    kind: 'chain',
    residue,
    entries: Object.freeze(entries),
    signAt(size: number | bigint): Sign {
      const q = branch(size, residue);
      const positive: Polynomial[] = [],
        negative: Polynomial[] = [];
      const chosen = new Map<SpinPrimitiveComparison, Sign>();
      for (const entry of entries) {
        let sum = entry.ordinary;
        for (const { comparison, coefficient } of entry.lower) {
          let sign: Sign = 1;
          if (comparison !== undefined) {
            sign = chosen.get(comparison) ?? comparison.signAt(q);
            chosen.set(comparison, sign);
          }
          sum = sum.add(coefficient.scale(sign));
        }
        positive.push(sum.add(entry.leading));
        negative.push(sum.add(entry.leading.scale(-1)));
      }
      return chainSign(q, positive, negative);
    },
  });
}

function key(rule: SpinPrimitiveSign) {
  return [rule.kind, rule.index, rule.seedSign, rule.core].join(':');
}

/** Compile the exact subgroup numerators once per primitive in the packet. */
export function primitiveComparisons(
  spectrum: ExchangeSpectrum,
  differences: readonly (readonly FaithfulSpinPacketTerm[])[],
  marks: SpinPrimitiveMarks,
): readonly SpinPrimitiveComparison[] {
  const cache = new Map<string, SpinPrimitiveComparison>();
  function prepare(rule: SpinPrimitiveSign): SpinPrimitiveComparison {
    const id = key(rule);
    const prior = cache.get(id);
    if (prior !== undefined) {
      return prior;
    }
    const { index, seedSign, core } = rule;
    const frame = {
      symbol: primitiveSymbol(index, seedSign).rows,
      coveringSign: 1 as const,
      maximumTerms: spectrum.order.domain.maximumTerms,
    };
    const auxiliary = exchangeSpectrum(
      {
        ...frame,
        ...coreSlot(core),
      },
      spectrum.residue,
    );
    let result: SpinPrimitiveComparison;
    if (rule.kind === 'graph') {
      result = graph(rule, auxiliary);
    } else {
      result = chain(rule, auxiliary, marks, prepare);
    }
    cache.set(id, result);
    return result;
  }
  for (const terms of differences) {
    for (const { theta } of terms) {
      if (theta.primitiveSign !== undefined) {
        prepare(theta.primitiveSign);
      }
    }
  }
  return Object.freeze([...cache.values()]);
}

function coreSlot(core: number) {
  if (core === 0) {
    return {};
  }
  return { exceptional: Array.from({ length: core }, (_, j) => core - j) };
}

/** Use only the prepared polynomial comparisons for the requested field. */
export function preparedSigns(
  tests: readonly SpinPrimitiveComparison[],
  field: bigint,
): (rule: SpinPrimitiveSign) => Sign {
  const signs = new Map<string, Sign>();
  for (const test of tests) {
    signs.set(key(test), test.signAt(field));
  }
  return (rule) => {
    const sign = signs.get(key(rule));
    if (sign === undefined) {
      throw new Error('Missing primitive comparison');
    }
    return sign;
  };
}
