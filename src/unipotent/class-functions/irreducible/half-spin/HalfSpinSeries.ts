import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { spinFrame, type SpinFrame } from '../spin/SpinFrame.js';
import type { SpinTrace } from '../spin/SpinTrace.js';
import type { HalfSpinColumn, HalfSpinPoint, HalfSpinPair } from './HalfSpinTypes.js';

/** Realize the chosen quotient lattice by its actual pinned root datum. */
function quotientDatum(dimension: number, eta: 0 | 1): RootDatum {
  const group = rootdatum('halfspin', dimension);
  if (eta === 0) {
    return group;
  }
  if (eta !== 1) {
    throw new RangeError('Choose weight lattice index zero or one');
  }
  const fork = (a: readonly (readonly number[])[]) => [a[1], a[0], ...a.slice(2)];
  return new RootDatum(fork(group.simpleroots), fork(group.simplecoroots));
}

/** Apply the dual lift once, after orientation and before reduction in the quotient lattice. */
export function halfSpinFrame(
  field: bigint,
  oriented: readonly Rational[],
  quotient: 0 | 1,
  dualLift: Sign,
  coveringSign: Sign,
): { frame: SpinFrame; logarithm: readonly Rational[] } {
  const logarithm = [...oriented];
  if (dualLift === -1) {
    logarithm[0] = logarithm[0].add(1);
  }
  const group = quotientDatum(2 * logarithm.length, quotient);
  return {
    frame: spinFrame(group, field, logarithm, coveringSign),
    logarithm: Object.freeze(logarithm),
  };
}

/** Read the complete ordinary sum on a connected or fused rational column of the same group. */
export function spinColumnValue(sum: FaithfulSpinCharacter, column: HalfSpinColumn): Polynomial {
  if ('semisimple' in column) {
    return sum.connectedValue(column.semisimple, column.selected, column.unipotent, column.options);
  }
  return sum.mixedValue(column.mixed, column.selected, column.options);
}

/** Combine a marked difference with the ordinary column on the same quotient class. */
export function halfSpinPair<T>(
  ordinary: () => FaithfulSpinCharacter,
  nonlifting: (point: HalfSpinPoint) => SpinTrace<T>,
): Pick<HalfSpinPair<SpinTrace<T>>, 'nonlifting' | 'values'> {
  return {
    nonlifting,
    values(point: HalfSpinPoint, column: HalfSpinColumn): readonly [Polynomial, Polynomial] {
      return nonlifting(point).constituents(spinColumnValue(ordinary(), column));
    },
  };
}
