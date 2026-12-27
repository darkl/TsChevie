import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { twoBlockFlags } from '../elliptic/SpinGreenFlags.js';
import { triangularTwist, twoBlockTwist, type LocalTwist } from '../elliptic/SpinGreenSeries.js';
import { checkedSign, type QuadraticSigns } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type { SpinLiftShape } from '../spin/SpinEvaluation.js';
import { linearTarget } from './PairedLinear.js';
import type { PairedSpinClass, PairedSpinTransport } from './PairedSpinTypes.js';

const zero = new Polynomial([]);
const one = new Polynomial([1]);

type Target<Frame> = (cycles: Bipartition, frame: Frame) => Polynomial;

/** Multiply local Green values in primary order. A vanishing factor needs no further frames. */
export function targetProduct<Frame>(
  targets: readonly Target<Frame>[],
  cycles: readonly Bipartition[],
  frame: Frame,
): Polynomial {
  let value = one;
  for (const [index, target] of targets.entries()) {
    value = value.mul(target(cycles[index], frame));
    if (value.isZero) {
      break;
    }
  }
  return value;
}

/** Compare the transported regular Levi representative with the pinned one. */
export function transportSign(mark: PairedSpinTransport): Sign {
  return checkedSign(mark.sign, 'Transported regular mark');
}

/** Compute one rational flag function per transported family and reuse it for all twists. */
export function spinTarget(
  block: SignedSpinFixed,
  primary: number,
  field: QuadraticSigns,
  point: Pick<PairedSpinClass, 'complete'>,
  count: () => void,
): (cycles: Bipartition, family?: Sign) => Polynomial {
  const dimension = primaryBlockSize(block);
  const rank = Math.floor(dimension / 4);
  let residual: 0 | 1 = 0;
  if (dimension % 2 !== 0) {
    residual = 1;
  }
  const twists = new Map<Sign, LocalTwist>();

  function forFamily(end: Sign): LocalTwist {
    const flags = (): Polynomial =>
      twoBlockFlags(field, primary, block, rank, (columns, remaining) => {
        if ((residual === 1) !== (remaining !== undefined)) {
          return zero;
        }
        count();
        const mark = point.complete({ primary, columns });
        if (residual === 0 && checkedSign(mark.family, 'Completed maximal family') !== end) {
          return zero;
        }
        return one.scale(checkedSign(mark.spinor, 'Flag spinor'));
      });

    const twist = twoBlockTwist(block.partition, residual, flags);
    return triangularTwist(residual, rank, twist);
  }

  return (cycles, family) => {
    if (rank === 0) {
      return one;
    }
    let end: Sign = 1;
    if (residual === 0) {
      end = checkedSign(family, 'Transported maximal family');
    }
    let twist = twists.get(end);
    if (twist === undefined) {
      twist = forFamily(end);
      twists.set(end, twist);
    }
    return twist(cycles);
  };
}

/** Reuse the same marked two-block factors over every assignment of semisimple scalars. */
export function pairedTargets(
  vector: Pick<SpinLiftShape, 'primary' | 'minus' | 'two'>,
  point: Pick<PairedSpinClass, 'complete'>,
  count: () => void,
  threeSpace?: (block: SignedSpinFixed, index: number) => LocalTwist,
): readonly Target<PairedSpinTransport>[] {
  return vector.primary.map((block, index) => {
    if ('eigenvalue' in block) {
      if (threeSpace !== undefined && block.eigenvalue === 1) {
        return threeSpace(block, index);
      }
      const evaluate = spinTarget(block, index, vector, point, count);
      return (cycles: Bipartition, mark: PairedSpinTransport): Polynomial => {
        // Access only the end actually consumed by this target. These
        // fields may trigger independent rational comparisons.
        if (primaryBlockSize(block) % 2 !== 0) {
          return evaluate(cycles);
        }
        if (block.eigenvalue === -1) {
          return evaluate(cycles, mark.negativeFamily);
        }
        return evaluate(cycles, mark.positiveFamily);
      };
    }
    return linearTarget(block);
  });
}
