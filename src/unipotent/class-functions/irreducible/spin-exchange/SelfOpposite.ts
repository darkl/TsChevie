import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { dominoGreen, dominoTargets } from '../domino/DominoIntersection.js';
import { dominoClasses, dominoFrame } from '../domino/DominoWeyl.js';
import { expansion } from '../elliptic/SpinCycleExpansion.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import { assignSpinOrbits, pairedLifts, transportedCycles } from '../paired/PairedIntersection.js';
import { transportSign } from '../paired/PairedSpinGreen.js';
import type { PairedSpinTransport } from '../paired/PairedSpinTypes.js';
import { spinWeight, supported, spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinTermCounter } from '../spin/SpinEvaluation.js';
import type { PacketVector } from '../spin-packets/PacketShape.js';
import type { FaithfulSpinPacketTerm } from '../spin-packets/PacketTerms.js';
import {
  staircaseContributions,
  type StaircaseMarks,
} from '../staircase/StaircaseIntersections.js';
import { staircaseShape } from '../staircase/StaircaseOrder.js';
import { determinantPhase } from './ExchangeDeterminant.js';
import { ordinaryFactors, ordinarySlots } from './ExchangeOrdinary.js';
import { candidates, sources, type PhaseTerm } from './ExchangeSources.js';
import type {
  ExchangeSpectrum,
  ExchangedSpinStart,
  SignedSpinPacketPoint,
} from './ExchangeSpectrum.js';

type Phase = FaithfulSpinPacketTerm['theta'];

function embeddedEnd(spectrum: ExchangeSpectrum): Sign {
  const { order } = spectrum;
  if ('orientation' in order) {
    return order.orientation;
  }
  return 1;
}

function staircase(
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  vector: PacketVector,
  phases: Phase[],
): PhaseTerm[] {
  const { order, rows, coveringSign, referenceLift } = spectrum;
  const { dimension, maximumTerms } = order.domain;
  let volume: Sign | undefined;
  if (!order.odd) {
    volume = (embeddedEnd(spectrum) * (-1) ** (spinPartitionSize(order.lambda) / 2)) as Sign;
  }
  const shape = staircaseShape(order, dimension, coveringSign, order.minus, volume, referenceLift);
  const domain = { blocks: rows, maximumTerms, coveringSign };
  const { transportTuple: _mixed, staircaseTransport, ...marks } = point;
  let comparisons: StaircaseMarks<ExchangedSpinStart> = marks;
  if (staircaseTransport !== undefined) {
    comparisons = { ...marks, transportTuple: staircaseTransport };
  }
  const evaluate = staircaseContributions<ExchangedSpinStart>(
    { ...shape, domain },
    vector,
    comparisons,
    (positive, negative, x, count) =>
      sources(spectrum, point, phases, vector, positive, negative, { x, c: [[], []] }, count),
  );
  if (evaluate === undefined) {
    return [];
  }
  const mark = spinWeight(point.spinor, (referenceLift * vector.lift) as Sign, coveringSign);
  const scale = shape.coefficient.scale(mark);
  const reference = phases.push({ kind: 'theta', powers: [] }) - 1;
  const terms: PhaseTerm[] = [];
  for (const { cycles, coefficient } of expansion(
    shape.quotient,
    shape.relativeRank,
    maximumTerms,
  )) {
    for (const { phaseIndex, value } of evaluate(cycles)) {
      terms.push({
        phaseIndex: phaseIndex ?? reference,
        contribution: scale.mul(value).scale(coefficient),
      });
    }
  }
  return terms;
}

// A free r-cycle evaluates (2v−u+1/2)((εQ)^r−1). On its scalar
// torus this is the same exponent as the compressed determinant of a
// primary of relative degree r. The distinguished x cycles pair to zero.
function domino(
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  vector: PacketVector,
  phases: Phase[],
): PhaseTerm[] {
  const { order, rows, coveringSign } = spectrum;
  const { dimension, maximumTerms } = order.domain;
  const { core, relativeRank: pairs, quotient } = order;
  const { residualDimension, maximalFamily, active, sign } = dominoFrame(
    dimension,
    embeddedEnd(spectrum),
    pairs,
    core,
    spectrum.additiveScaleProduct,
  );
  const lifts = pairedLifts(vector, point.spinor, coveringSign, maximalFamily);
  if (lifts.length === 0) {
    return [];
  }
  const flags = point.domino;
  if (flags === undefined) {
    throw new RangeError('Supply the pinned domino flag completion');
  }
  const count = spinTermCounter(maximumTerms, 'Signed Weyl induction exceeds maximumTerms');
  const targets = dominoTargets(vector, flags, residualDimension, count);
  const factors = ordinarySlots(spectrum, ordinaryFactors(spectrum).factors);
  const rankSign = orthogonalInductionSign(
    { rank: Math.floor(dimension / 2), form: 'split' },
    factors,
  );
  const gaussProduct = new Polynomial([sign * order.minus ** Math.floor(active / 2)], active / 2);
  const normalization = { dimension, residualDimension, rankSign, gaussProduct };
  const twists = dominoClasses(
    { pairs, quotient, returns: rows, maximumTerms },
    (block, degree, sign) => Object.freeze({ block, degree, sign }),
  );
  const terms: PhaseTerm[] = [];
  for (const twist of twists) {
    const blocks = twist.cycles.map((c) => ({ ...c, size: 1 }));
    const domain = { dimension, residualDimension, blocks };
    const choices = candidates(domain, vector);
    for (const assigned of assignSpinOrbits(domain, vector.primary, choices, count)) {
      const primaries = Object.freeze(
        assigned.map(({ phase, ...start }) => Object.freeze({ ...start, ...phase })),
      );
      const free: ExchangedSpinStart[] = [];
      for (const primary of primaries) {
        const { block, degree } = twist.cycles[primary.block];
        if (block !== null) {
          free.push({ ...primary, block, degree: degree / rows[block].degree });
        }
      }
      const phaseIndex =
        phases.push(determinantPhase(spectrum, vector, free, active % 2 === 1)) - 1;
      const cycles = transportedCycles(domain, vector.primary, primaries);
      const positions = lifts.map(({ sign, opposite }) => {
        count();
        let mark: PairedSpinTransport;
        if (vector.primary.length === 1 && 'eigenvalue' in vector.primary[0]) {
          mark = { sign: 1, positiveFamily: maximalFamily, negativeFamily: maximalFamily };
        } else {
          if (flags.transport === undefined) {
            throw new RangeError('Supply each mixed domino transport');
          }
          mark = flags.transport({ twist, primaries, opposite });
        }
        const factors = targets.map((t, j) => t(cycles[j], mark));
        return { theta: CyclotomicNumber.of(sign), transport: transportSign(mark), factors };
      });
      const value = dominoGreen(normalization, twist, positions);
      terms.push({ phaseIndex, contribution: value.semisimple.scale(twist.coefficient) });
    }
  }
  return terms;
}

/** Evaluate the isolated x²=−μ slot with the pinning or the staircase reference. */
export function selfOppositeTerms(
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  vector: PacketVector,
  phases: Phase[],
): PhaseTerm[] {
  if (!supported(vector.primary, spectrum.coveringSign)) {
    return [];
  }
  if (spectrum.order.core < 2) {
    return domino(spectrum, point, vector, phases);
  }
  return staircase(spectrum, point, vector, phases);
}
