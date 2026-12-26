import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { twoBlockFlags } from '../elliptic/SpinGreenFlags.js';
import { regularCorrection, twoBlockTwist, type LocalTwist } from '../elliptic/SpinGreenSeries.js';
import { checkedSign, type QuadraticSigns } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { linearTarget } from './PairedLinear.js';
import type { SignedVectorClass } from '../signed/SignedSpinDomain.js';
import type { PairedSpinClass, PairedSpinTransport } from './PairedSpinTypes.js';

const zero = new Polynomial([]);
const one = new Polynomial([1]);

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
    let base: Polynomial | undefined;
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

    return twoBlockTwist(block.partition, residual, () => (base ??= flags()));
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
    return twist(cycles).scale(regularCorrection(residual, rank, cycles));
  };
}

/** Reuse the same marked two-block factors over every assignment of semisimple scalars. */
export function pairedTargets(
  vector: SignedVectorClass,
  point: Pick<PairedSpinClass, 'complete'>,
  count: () => void,
  threeSpace?: (block: SignedSpinFixed, index: number) => (cycles: Bipartition) => Polynomial,
): readonly ((cycles: Bipartition, marks: PairedSpinTransport) => Polynomial)[] {
  return vector.primary.map((block, index) => {
    if ('eigenvalue' in block) {
      if (threeSpace !== undefined && block.eigenvalue === 1) {
        return threeSpace(block, index);
      }
      const evaluate = spinTarget(block, index, vector, point, count);
      return (cycles: Bipartition, mark: PairedSpinTransport): Polynomial => {
        let family = mark.positiveFamily;
        if (block.eigenvalue === -1) {
          family = mark.negativeFamily;
        }
        return evaluate(cycles, family);
      };
    }
    const axis = { size: primaryBlockSize(block) / 2, degree: block.degree, sign: block.sign };
    return ([cycles]: Bipartition): Polynomial => linearTarget(axis, block.partition, cycles);
  });
}
