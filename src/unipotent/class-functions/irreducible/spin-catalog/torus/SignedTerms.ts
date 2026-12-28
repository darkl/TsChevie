import { rotationPolynomial } from '../../half-spin/HalfSpinCalibration.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { symbolBipartition } from '../../../../levi/shared/ClassicalLeviCharacters.js';
import { twoRunnerData } from '../../../../type-a/UnitaryPartitions.js';
import { dominoGreen } from '../../domino/DominoIntersection.js';
import { dominoClasses, dominoFrame } from '../../domino/DominoWeyl.js';
import {
  expansion,
  orbits,
  regularComparison,
  regularProduct,
} from '../../elliptic/SpinCycleExpansion.js';
import { triangularCorrection } from '../../elliptic/SpinGreenSeries.js';
import { vacuumReturn } from '../../half-spin/HalfSpinDomino.js';
import { exchangedGreen } from '../../half-spin/HalfSpinPositions.js';
import { staircaseReturn } from '../../half-spin/HalfSpinStaircase.js';
import { forkBranching, forkWeights } from '../../half-spin-forks/HalfSpinBranching.js';
import { checkedSign } from '../../signed/SignedSpinDomain.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import { dualVolumeIndex } from '../../spin-central/SpinCentre.js';
import { exchangeSpectrum, type ExchangeSpectrum } from '../../spin-exchange/ExchangeSpectrum.js';
import { staircaseShape } from '../../staircase/StaircaseOrder.js';
import type { HalfSpinNonliftingFamily } from '../half-spin/ClassTypes.js';
import type { SpinCharacterFamily } from '../rows/SpinCharacterCatalog.js';
import type { dualFrame } from './DualTori.js';
import type {
  HalfSpinTorusMarks,
  HalfSpinTorusTerm,
  HalfSpinTorusPosition,
} from './ExpressionTypes.js';
import { dominoPairing, selectionPairing } from './ScalarWeights.js';
import { signedColumn, signedPositions, type SignedPosition } from './SignedSources.js';

type Frame = ReturnType<typeof dualFrame>;
interface Context {
  readonly vector: ReturnType<typeof signedColumn>;
  readonly frame: Frame;
  readonly spectrum: ExchangeSpectrum;
  readonly dualLift: Sign;
  readonly marks: HalfSpinTorusMarks;
  readonly count: () => void;
  readonly limit: number;
  readonly quotient: 0 | 1;
}

function transport(marks: HalfSpinTorusMarks, tuple: HalfSpinTorusPosition) {
  if (marks.transportTuple) {
    return checkedSign(marks.transportTuple(tuple), 'Transported source tuple');
  }
  return checkedSign(marks.transport, 'Transported source');
}

// One shared completed maximal flag per family. Opposite covering
// points occur together exactly when there is a fixed sign space.
function vacuum(ctx: Context) {
  const { vector, marks, count, frame } = ctx;
  const green = vacuumReturn(vector.fixed, marks, count);
  return (position: SignedPosition, word: Omit<HalfSpinTorusPosition, 'opposite' | 'scalars'>) => {
    let total = new Polynomial([]);
    for (const opposite of [false, true]) {
      if (opposite && !green) {
        continue;
      }
      const tuple = { ...word, scalars: position.scalars, opposite };
      let value = position.value;
      if (green) {
        const end = checkedSign(marks.family?.(tuple), 'Transported maximal family');
        value = value.mul(exchangedGreen(green(position.fixed, end)));
      }
      const sign = transport(marks, tuple);
      if (opposite) {
        value = value.scale(frame.coveringSign);
      }
      total = total.add(value.scale(sign));
    }
    return total;
  };
}

function domino(ctx: Context): HalfSpinTorusTerm[] {
  const { spectrum, frame, vector, marks, count, dualLift, limit } = ctx;
  const { rows, order } = spectrum;
  const { dimension } = order.domain;
  const { core, relativeRank: pairs, quotient } = twoRunnerData(order.lambda);
  const { active, sign, residualDimension } = dominoFrame(
    dimension,
    1,
    pairs,
    core,
    spectrum.additiveScaleProduct,
  );
  const gaussProduct = new Polynomial([sign * order.minus ** Math.floor(active / 2)], active / 2);
  const normalization = { dimension, residualDimension, rankSign: frame.rankSign, gaussProduct };
  const local = vacuum(ctx);
  const twists = dominoClasses(
    { pairs, quotient, returns: rows, maximumTerms: limit },
    (block, degree, sign) => ({ block, degree, sign }),
  );
  const terms: HalfSpinTorusTerm[] = [];
  for (const twist of twists) {
    for (const p of signedPositions(vector, 0, twist.cycles, marks, count)) {
      const value = local(p, { cycles: twist.exceptional, twist });
      if (value.isZero) {
        continue;
      }
      const term = dominoGreen(normalization, twist, [
        {
          theta: CyclotomicNumber.of(dualLift),
          transport: CyclotomicNumber.of(1),
          factors: [value],
        },
      ]);
      terms.push({
        coefficient: term.semisimple.scale(twist.coefficient),
        pairing: dominoPairing(vector.free, spectrum, twist.cycles, p.scalars),
        absoluteGauss: active % 2 !== 0,
      });
    }
  }
  return terms;
}

function prefixes(ctx: Context) {
  const {
    frame: { r, symbol, coveringSign },
    spectrum: {
      order: { minus },
    },
    limit,
  } = ctx;
  if (r === 0) {
    return [{ cycles: [], factor: new Polynomial([1]) }];
  }
  const partition = symbolBipartition(symbol)[0];
  const branching = forkBranching(r / 2, minus, limit, coveringSign);
  return forkWeights(partition, branching, minus).map(({ cycles, comparison, coefficient }) => ({
    cycles,
    factor: regularProduct(minus, [cycles, []]).scale(coefficient.mul(comparison)),
  }));
}

// Prefix and residual cycles are allocated at once. The linear
// two-block permutation at the selected prefix is always positive.
function refined(ctx: Context): HalfSpinTorusTerm[] {
  const { spectrum, frame, vector, marks, count, dualLift, limit } = ctx;
  const { order, absoluteGauss } = spectrum;
  const { lambda, minus } = order;
  const { coveringSign: omega, r } = frame;
  const data = twoRunnerData(lambda);
  const { core, relativeRank, quotient } = data;
  const terms: HalfSpinTorusTerm[] = [];
  const local = vacuum(ctx);
  let target: ReturnType<typeof staircaseReturn>;
  if (core !== 0) {
    target = staircaseReturn(vector, core, omega, marks, count);
    if (!target) {
      return [];
    }
  }
  const seed = target?.start.size ?? 0;
  // Matching forks put the oriented end on the prefix. Without one,
  // deleting free four-spaces preserves the volume and shifts the lattice.
  let eta: 0 | 1 = 0;
  if (r === 0) {
    eta = ((ctx.quotient + spectrum.rows.reduce((a, b) => a + b.degree * b.size, 0)) % 2) as 0 | 1;
  }
  let calibration: ReturnType<typeof rotationPolynomial> | undefined;
  let base = new Polynomial([dualLift]);
  if (target) {
    const chains = target.start.space.partition.length;
    const shape = staircaseShape(data, 2 * frame.x.length, omega, minus, undefined);
    base = shape.coefficient.scale(new Rational(1, 2n ** BigInt(chains / 2 - 1)));
  }
  const weights = expansion(quotient, relativeRank, limit);
  for (const prefix of prefixes(ctx)) {
    const refinement = prefix.cycles;
    const selected = refinement.map((degree) => ({ degree, sign: 1 as const }));
    for (const { cycles, coefficient } of weights) {
      let factor = base.mul(prefix.factor).scale(coefficient);
      if (target) {
        factor = factor.scale(triangularCorrection(core, relativeRank, cycles));
      } else {
        factor = factor
          .mul(regularProduct(minus, cycles))
          .scale(regularComparison(minus, cycles, relativeRank));
      }
      const word = [...selected, ...orbits(cycles)];
      for (const p of signedPositions(vector, seed, word, marks, count, spectrum)) {
        const tuple = {
          cycles,
          ...(r > 0 && { refinement }),
          ...(p.paired && { paired: p.paired }),
        };
        let value: Polynomial;
        if (target) {
          value = p.value.mul(exchangedGreen(target.green(p.fixed)));
          if (value.isZero) {
            continue;
          }
          if (relativeRank > 0 || r > 0 || p.paired) {
            value = value.scale(
              transport(marks, {
                ...tuple,
                scalars: p.scalars,
                opposite: false,
                residualVolume: dualVolumeIndex(2 * seed, eta),
              }),
            );
          }
        } else {
          value = local(p, tuple);
        }
        if (!value.isZero) {
          const pairing = [...selectionPairing(vector.free, refinement, p.scalars), ...p.pairing];
          if (target) {
            calibration ??= rotationPolynomial(core, omega, eta, dualLift, spectrum.residue);
          }
          terms.push({
            coefficient: factor.mul(value),
            pairing,
            absoluteGauss,
            ...(calibration && { calibration }),
          });
        }
      }
    }
  }
  return terms;
}

/** Ordered difference on negative Frobenius classes. Keep each
 * independently marked transport until after the Levi inversion. */
export function signedTerms(
  source: SpinCharacterFamily,
  column: HalfSpinNonliftingFamily,
  frame: Frame,
  dualLift: Sign,
  marks: HalfSpinTorusMarks,
  count: () => void,
  limit: number,
): HalfSpinTorusTerm[] {
  if (source.source.kind !== 'paired') {
    return [];
  }
  const vector = signedColumn(column, source.coveringSign);
  if (!vector.supported || vector.determinant !== 1) {
    return [];
  }
  const spectrum = exchangeSpectrum(
    { ...source.source.label, maximumTerms: limit },
    source.residue,
  );
  const context = {
    vector,
    frame,
    spectrum,
    dualLift,
    marks,
    count,
    limit,
    quotient: column.quotient,
  };
  const { core } = twoRunnerData(spectrum.order.lambda);
  if (core === 0 && vector.dimension % 4 !== 0) {
    return [];
  }
  if (core === 0 && frame.r === 0) {
    return domino(context);
  }
  return refined(context);
}
