import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { pairedLifts } from '../paired/PairedIntersection.js';
import { sources, type PhaseTerm } from './ExchangeSources.js';
import { pairedTargets, targetProduct, transportSign } from '../paired/PairedSpinGreen.js';
import { spinTermCounter } from '../spin/SpinEvaluation.js';
import { vectorDifferences } from './VectorDifferences.js';
import { selfOppositeTerms } from './SelfOpposite.js';
import { orderedPacketTerms } from '../spin-packets/PacketDifferences.js';
import type { PacketVector } from '../spin-packets/PacketShape.js';
import { collect, packetPhase, type FaithfulSpinPacketTerm } from '../spin-packets/PacketTerms.js';
import type { SignedSpinPacketPoint, ExchangeSpectrum } from './ExchangeSpectrum.js';

type Phase = FaithfulSpinPacketTerm['theta'];
const empty: Bipartition = [[], []];

function pureTerms(
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  vector: PacketVector,
  phases: Phase[],
): PhaseTerm[] {
  const { order, coveringSign } = spectrum;
  const { free } = point;
  if (
    free === undefined ||
    typeof free.transport !== 'function' ||
    typeof free.complete !== 'function'
  ) {
    throw new RangeError(
      'Supply the free transport and rational flag completion for a pure type-A pair',
    );
  }
  let end: 1 | -1 = 1;
  if ('orientation' in order) {
    end = order.orientation;
  }
  const lifts = pairedLifts(vector, point.spinor, coveringSign, end);
  if (lifts.length === 0) {
    return [];
  }
  const count = spinTermCounter(order.domain.maximumTerms, 'Paired induction exceeds maximumTerms');
  const targets = pairedTargets(vector, free, count);
  const terms: PhaseTerm[] = [];
  for (const tuple of sources(
    spectrum,
    point,
    phases,
    vector,
    vector.dimension % 2,
    0,
    { c: empty, x: empty },
    count,
  )) {
    const { primaries, sourceCycles: cycles, coefficient, returns, phaseIndex } = tuple;
    for (const { opposite, sign } of lifts) {
      count();
      const mark = free.transport(Object.freeze({ primaries, cycles, opposite }), end);
      const local = targetProduct(targets, returns, mark).scale(sign * transportSign(mark));
      terms.push({ phaseIndex, contribution: coefficient.mul(local) });
    }
  }
  return terms;
}

/** Expand the same four-set positions with or without additional signed return cycles. */
export function exchangeDifferences(
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  vector: PacketVector,
  firstOnly: boolean = false,
): readonly (readonly FaithfulSpinPacketTerm[])[] {
  const { order } = spectrum;
  const isolated = order.symbol.rank === 0 && order.lambda.length > 0;
  if (
    spectrum.rows.length > 0 &&
    (!isolated || order.core >= 2) &&
    typeof point.cut !== 'function'
  ) {
    throw new RangeError('Supply the marked determinant cut for each exchanged return');
  }
  const phases: Phase[] = [];
  let components: readonly (readonly PhaseTerm[])[];
  if (isolated) {
    components = [selfOppositeTerms(spectrum, point, vector, phases)];
  } else if ('matching' in order) {
    components = vectorDifferences(order, spectrum, point, vector, phases, firstOnly);
  } else if (order.symbol.rank === 0) {
    components = [pureTerms(spectrum, point, vector, phases)];
  } else {
    components = orderedPacketTerms(
      order,
      point,
      vector,
      spectrum.rows.length === 0,
      (v, positive, negative, word, count) =>
        sources(spectrum, point, phases, v, positive, negative, word, count),
      firstOnly,
    );
  }
  // At a central translate of u, the doubled determinant already
  // supplies the four-set part of β. The selected volume differs by
  // the embedded end and the x-slot pairing. Compare the lifts once.
  const [fixed] = vector.primary;
  let lift = 1;
  if (
    spectrum.coveringSign === -1 &&
    order.symbol.rank === 0 &&
    !order.odd &&
    order.sector !== undefined &&
    vector.primary.length === 1 &&
    'eigenvalue' in fixed &&
    fixed.eigenvalue === -1
  ) {
    lift = Number(order.sector.beta.toBigInt());
  }
  return Object.freeze(
    components.map((terms) => {
      const sum = new Map<string, FaithfulSpinPacketTerm>();
      for (const { phaseIndex, contribution, primitiveSign } of terms) {
        if (phaseIndex === undefined) {
          throw new Error('Missing determinant monomial');
        }
        let phase = phases[phaseIndex];
        if (primitiveSign !== undefined) {
          phase = { ...phase, primitiveSign };
        }
        const { theta, coefficient } = packetPhase(spectrum.residue, phase, contribution);
        collect(sum, theta, coefficient.scale(lift));
      }
      return Object.freeze([...sum.values()]);
    }),
  );
}
