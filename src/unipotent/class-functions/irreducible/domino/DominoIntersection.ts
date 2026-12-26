import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { twoChainTwist } from '../elliptic/SpinGreenFlags.js';
import { triangularTwist, type LocalTwist } from '../elliptic/SpinGreenSeries.js';
import { markedSpinGreen, spinGreenTerm } from '../elliptic/SpinLocalGreen.js';
import type { SpinGreenFlag, SpinGreenPoint } from '../elliptic/SpinGreenTypes.js';
import {
  pairedLifts,
  semisimpleAssignments,
  transportedCycles,
  twoBlockAssignment,
} from '../paired/PairedIntersection.js';
import { pairedTargets, transportSign } from '../paired/PairedSpinGreen.js';
import type { PairedSpinPrimary, PairedSpinTransport } from '../paired/PairedSpinTypes.js';
import { spinTermCounter, type SpinLiftShape, type SpinLift } from '../spin/SpinEvaluation.js';
import type { SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { spinTrace } from '../spin/SpinTrace.js';
import type { DominoDomain } from './DominoWeyl.js';
import type {
  DominoSpinClass,
  DominoSpinTerm,
  DominoSpinTrace,
  DominoSpinTwist,
} from './DominoSpinTypes.js';

const one = new Polynomial([1]);

type CycleWord = { readonly cycles: readonly { readonly degree: number; readonly sign: 1 | -1 }[] };
function cyclesOf(twist: CycleWord): Bipartition {
  const lengths = (sign: number): number[] =>
    twist.cycles
      .filter((c) => c.sign === sign)
      .map((c) => c.degree)
      .sort((a, b) => b - a);
  return [lengths(1), lengths(-1)];
}

function theta(twist: DominoSpinTwist, primaries: readonly PairedSpinPrimary[]): CyclotomicNumber {
  let phase = new Rational(0);
  for (const { block, phase: x } of primaries) {
    phase = phase.add(x.mul(twist.cycles[block].weight));
  }
  phase = moduloOne(phase);
  return CyclotomicNumber.rootOfUnity(safeNumber(phase.denominator), safeNumber(phase.numerator));
}

/** Attach a marked local Green factor to every occupied target space. */
export function dominoTargets(
  vector: SpinLiftShape,
  point: Pick<DominoSpinClass, 'complete'>,
  residualDimension: DominoDomain['residualDimension'],
  count: () => void,
) {
  // The positive space retains a regular three-space at triangular index 2.
  // The external spinor character has already been applied to the lift.
  function threeSpace(block: SignedSpinFixed, primary: number): LocalTwist {
    const rank = (primaryBlockSize(block) - 3) / 4;
    const local = twoChainTwist(
      vector,
      primary,
      block,
      {
        ...block,
        residualDimension: 3,
        spinor: 1,
        complete({ columns, residual }: SpinGreenFlag): 1 | -1 {
          return point.complete({ primary, columns, residual }).spinor;
        },
      },
      rank,
      count,
    );
    return triangularTwist(2, rank, local);
  }

  let residualTarget: typeof threeSpace | undefined;
  if (residualDimension === 3) {
    residualTarget = threeSpace;
  }
  return pairedTargets(vector, point, count, residualTarget);
}

/** Apply the same marked ambient normalization to the covering and formal positions. */
export function dominoGreen(
  domain: Pick<DominoDomain, 'dimension' | 'residualDimension' | 'rankSign' | 'gaussProduct'>,
  twist: CycleWord,
  points: readonly SpinGreenPoint[],
) {
  const { dimension, residualDimension } = domain;
  const rank = Math.floor(dimension / 2),
    relativeRank = Math.floor(rank / 2);
  // The ambient pinning takes u₀ = u_* and Y(v_h) = 1. The local
  // factors in the numerator retain their own geometric corrections.
  const ambient = markedSpinGreen(rank, relativeRank, residualDimension, cyclesOf(twist), one);
  let centralizerRankSign: 1 | -1 = 1;
  if (domain.rankSign !== ambient.groupRankSign) {
    centralizerRankSign = -1;
  }
  return spinGreenTerm(ambient, {
    centralizerRankSign,
    gaussProduct: domain.gaussProduct,
    points,
  });
}

/** Evaluate the normalized terms of Theorems 19.1 and 20.1 on the marked class. */
export function dominoTrace(
  domain: DominoDomain,
  twists: readonly DominoSpinTwist[],
  point: DominoSpinClass,
  vector: SpinLift,
): DominoSpinTrace {
  const { field, dimension, coveringSign, maximumTerms, residualDimension } = domain;
  const lifts = pairedLifts(vector, point.spinor, coveringSign, domain.maximalFamily);
  if (lifts.length === 0) {
    return spinTrace<DominoSpinTerm>(field.q, coveringSign, []);
  }

  const count = spinTermCounter(maximumTerms, 'Signed Weyl induction exceeds maximumTerms');

  const targets = dominoTargets(vector, point, residualDimension, count);

  function intersections(twist: DominoSpinTwist): SpinGreenPoint[] {
    const points: SpinGreenPoint[] = [];
    // Each labelled cycle of two-spaces has exactly one scalar. The
    // ordinary paired assignment with capacity one therefore enumerates
    // distinct central points, even on cycles of the same signed length.
    const assignment = twoBlockAssignment(field, dimension, twist.cycles, residualDimension);
    for (const primaries of semisimpleAssignments(assignment, vector.primary, count)) {
      const cycles = transportedCycles(assignment, vector.primary, primaries);
      const character = theta(twist, primaries);
      for (const { opposite, sign } of lifts) {
        count();
        let mark: PairedSpinTransport;
        if (vector.primary.length === 1 && 'eigenvalue' in vector.primary[0]) {
          mark = {
            sign: 1,
            positiveFamily: domain.maximalFamily,
            negativeFamily: domain.maximalFamily,
          };
        } else {
          if (point.transport === undefined) {
            throw new RangeError('Supply the transported regular mark at each mixed central point');
          }
          mark = point.transport({ twist, primaries, opposite });
        }
        const transport = transportSign(mark);
        const factors = targets.map((f, j) => f(cycles[j], mark));
        points.push({ theta: character.mul(sign), transport, factors });
      }
    }
    return points;
  }

  return normalizedDomino(domain, twists, intersections);
}

/** Apply the pinning and fixed Weyl weights to covering or quotient intersections. */
export function normalizedDomino(
  domain: DominoDomain,
  twists: readonly DominoSpinTwist[],
  intersections: (twist: DominoSpinTwist) => readonly SpinGreenPoint[],
): DominoSpinTrace {
  const { field, coveringSign } = domain;
  const terms: DominoSpinTerm[] = [];
  for (const twist of twists) {
    const points = intersections(twist);
    if (points.length === 0) {
      continue;
    }
    const term = dominoGreen(domain, twist, points);
    terms.push(
      Object.freeze({
        twist,
        ...term,
        contribution: term.semisimple.scale(twist.coefficient),
      }),
    );
  }
  return spinTrace(field.q, coveringSign, terms);
}
