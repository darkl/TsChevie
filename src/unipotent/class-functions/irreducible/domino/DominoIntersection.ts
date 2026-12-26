import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { markedSpinGreen, spinGreenTerm, spinLocalGreen } from '../elliptic/SpinLocalGreen.js';
import type { SpinGreenFlag, SpinGreenPoint, SpinLocalGreen } from '../elliptic/SpinGreenTypes.js';
import { semisimpleAssignments, transportedCycles } from '../paired/PairedIntersection.js';
import { pairedTargets } from '../paired/PairedSpinGreen.js';
import type { PairedSpinPrimary, PairedSpinTransport } from '../paired/PairedSpinTypes.js';
import { checkedSign, signedVectorClass, supported } from '../signed/SignedSpinDomain.js';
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

function cyclesOf(twist: DominoSpinTwist): Bipartition {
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

/** Evaluate the individual normalized terms of (19.1) on the marked class. */
export function dominoTrace(
  domain: DominoDomain,
  twists: readonly DominoSpinTwist[],
  point: DominoSpinClass,
): DominoSpinTrace {
  const { field, dimension, coveringSign, maximumTerms, residualDimension } = domain;
  const vector = signedVectorClass(point.primary, field.q, point.orientation, dimension);
  const spinor = checkedSign(point.spinor, 'Spinor mark');
  const lift = checkedSign(point.lift, 'Spin lift');
  const terms: DominoSpinTerm[] = [];
  const fixed = vector.primary.filter((f) => 'eigenvalue' in f);
  if (
    !supported(vector.primary, coveringSign) ||
    (fixed.length === 0 && (vector.orientation === 'even') !== (domain.maximalFamily === 1))
  ) {
    return spinTrace(field.q, coveringSign, terms);
  }

  let remaining = maximumTerms;
  function count(): void {
    if (--remaining < 0) {
      throw new RangeError('Domino induction exceeds maximumTerms');
    }
  }

  function threeSpace(
    block: SignedSpinFixed,
    primary: number,
  ): (cycles: Bipartition) => Polynomial {
    let local: SpinLocalGreen | undefined;
    return (cycles) => {
      // All factors use their reference representatives. Apply the one
      // spinor mark of the input to the product, outside this calculation.
      local ??= spinLocalGreen(field.q, {
        residualDimension: 3,
        partition: block.partition,
        signs: block.signs,
        spinor: 1,
        maximumTerms,
          complete({ columns, residual }: SpinGreenFlag): 1 | -1 {
          count();
          const frames = columns.map((c) => Object.freeze({ ...c, primary }));
          return point.complete({ primary, columns: Object.freeze(frames), residual }).spinor;
        },
      });
      return local.twist(cycles).value;
    };
  }
  let targets: ReturnType<typeof pairedTargets>;
  if (residualDimension === 3) {
    targets = pairedTargets(vector, point, count, threeSpace);
  } else {
    targets = pairedTargets(vector, point, count);
  }

  function intersections(twist: DominoSpinTwist): SpinGreenPoint[] {
    const points: SpinGreenPoint[] = [];
    // Each labelled cycle of two-spaces has exactly one scalar. The
    // ordinary paired assignment with capacity one therefore enumerates
    // distinct central points, even on cycles of the same signed length.
    const blocks = twist.cycles.map(({ degree, sign }) => ({
      degree,
      sign,
      size: 1,
      field: { q: field.q ** BigInt(degree) },
    }));
    const assignment = { field, dimension, residualDimension, blocks };
    for (const primaries of semisimpleAssignments(assignment, vector.primary, count)) {
      const scalars = primaries.map(() => [1]);
      const cycles = vector.primary.map((f, j) =>
        transportedCycles(assignment, f, j, primaries, scalars),
      );
      const character = theta(twist, primaries);
      // Both Spin lifts are conjugate precisely when the vector
      // centralizer has the component reversing both fixed spaces.
      const lifts = [false];
      if (fixed.length === 2) {
        lifts.push(true);
      }
      for (const opposite of lifts) {
        count();
        let mark: PairedSpinTransport;
        if (fixed.length === 1 && vector.primary.length === 1) {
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
        const transport = checkedSign(mark.sign, 'Transported regular mark');
        let sign: number = spinor;
        if (coveringSign === -1) {
          sign *= lift * (-1) ** Number(opposite);
        }
        const factors = targets.map((f, j) => f(cycles[j], mark));
        points.push({ theta: character.mul(sign), transport, factors });
      }
    }
    return points;
  }

  const rank = Math.floor(dimension / 2);
  const relativeRank = Math.floor(rank / 2);
  for (const twist of twists) {
    const points = intersections(twist);
    if (points.length === 0) {
      continue;
    }
    // The ambient pinning takes u₀ = u_* and Y(v_h) = 1. The local
    // factors in the numerator retain their own geometric corrections.
    const ambient = markedSpinGreen(rank, relativeRank, residualDimension, cyclesOf(twist), one);
    let centralizerRankSign: 1 | -1 = 1;
    if (domain.rankSign !== ambient.groupRankSign) {
      centralizerRankSign = -1;
    }
    const term = spinGreenTerm(ambient, {
      centralizerRankSign,
      gaussProduct: domain.gaussProduct,
      points,
    });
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
