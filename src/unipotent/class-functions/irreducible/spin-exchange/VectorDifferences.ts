import { Rational } from '../../../../algebra/Rational.js';
import { rootTwo } from '../elliptic/SpinCycleExpansion.js';
import { graphPullbackTerms } from '../graph/GraphSpinCharacter.js';
import { mixedCalibration } from '../mixed/MixedSpinCalibration.js';
import { mixedTerms, type MixedComponent } from '../mixed/MixedSpinLocal.js';
import { mixedOrder } from '../mixed/MixedSpinOrder.js';
import type { MixedSpinParameter } from '../mixed/MixedSpinTypes.js';
import { mixedExpansion } from '../mixed/MixedSpinWeights.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { PacketVector, VectorOrder } from '../spin-packets/PacketShape.js';
import type { FaithfulSpinPacketTerm, SpinPrimitiveSign } from '../spin-packets/PacketTerms.js';
import { type PhaseTerm, sources } from './ExchangeSources.js';
import type { ExchangeSpectrum, SignedSpinPacketPoint } from './ExchangeSpectrum.js';

function primitive(order: VectorOrder, term: MixedComponent): PhaseTerm {
  if (term.index === order.firstIndex) {
    return term;
  }
  let kind: SpinPrimitiveSign['kind'] = 'chain';
  if (!order.odd && order.core === 0) {
    kind = 'graph';
  }
  const primitiveSign = Object.freeze({
    kind,
    index: term.index,
    seedSign: term.seedSign,
    core: Math.abs(order.core),
  });
  return { ...term, primitiveSign };
}

/** Keep each primitive orientation attached to its own coefficient through the fork transform. */
export function vectorDifferences(
  order: VectorOrder,
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  vector: PacketVector,
  phases: FaithfulSpinPacketTerm['theta'][],
  firstOnly: boolean,
): readonly (readonly PhaseTerm[])[] {
  const words = mixedExpansion(order);
  function evaluate(v: PacketVector, p: SignedSpinPacketPoint): readonly MixedComponent[] {
    return mixedTerms(
      order,
      words,
      p,
      v,
      (positive, negative, word, count) =>
        sources(spectrum, p, phases, v, positive, negative, word, count),
      spectrum.rows.length === 0,
      () => 1,
    );
  }
  const even = evaluate(vector, point);
  const left = even.map((term) => primitive(order, term));
  if (order.odd || firstOnly) {
    return [left];
  }
  const transported = graphPullbackTerms(vector, point, even, evaluate);
  const right = transported.map((term) => primitive(order, term));
  if (!order.forks) {
    // The cyclic Fourier coefficient has a factor i on the second
    // difference. The individual SO restrictions use the real basis.
    return [left, right];
  }
  const norm = rootTwo.div(2);
  const first = left.map((t) => ({ ...t, contribution: t.contribution.scale(norm) }));
  return [1, -1].map((side) => [
    ...first,
    ...right.map((t) => ({
      ...t,
      contribution: t.contribution.scale(norm.mul(side * order.pairing)),
    })),
  ]);
}

/** Resolve only the requested signs at specialization. The tests depend on
 * the initial symbol and staircase, independently of all four-set residues. */
export function primitiveResolver(
  spectrum: ExchangeSpectrum,
  field: bigint,
  calibrationPoint: MixedSpinParameter['calibrationPoint'],
): (rule: SpinPrimitiveSign) => Sign {
  let resolve: ReturnType<typeof mixedCalibration> | undefined;
  return (rule) => {
    if (resolve === undefined) {
      const { order } = spectrum;
      let parameter: MixedSpinParameter = {
        symbol: order.symbol.rows,
        multiplier: new Rational(0),
        maximumTerms: order.domain.maximumTerms,
      };
      if (order.core > 0) {
        const partition = Array.from({ length: order.core }, (_, j) => order.core - j);
        parameter = { ...parameter, exceptional: { phase: new Rational(1, 4), partition } };
      }
      if (calibrationPoint !== undefined) {
        parameter = { ...parameter, calibrationPoint };
      }
      resolve = mixedCalibration(mixedOrder(field, parameter));
    }
    return resolve(rule.index, rule.seedSign);
  };
}
