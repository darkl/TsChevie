import {
  checkedSign,
  signedVectorClass,
  type SignedVectorClass,
  type SpinPrimaryShape,
} from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinClass } from '../signed/SignedSpinTypes.js';

type Projection = Pick<SignedSpinClass, 'primary' | 'orientation'> & { readonly lift: Sign };

/** A single validated lift shared by the ordinary sum and the ordered difference. */
export interface SpinLift extends SignedVectorClass {
  readonly lift: Sign;
}

/** The signed Green calculations only use the class shapes and rational marks. */
export interface SpinLiftShape extends Omit<SpinLift, 'orbits' | 'primary'> {
  readonly primary: readonly SpinPrimaryShape[];
}

/** Freeze the vector primaries and resolve the covering mark once per evaluation. */
export function spinLift(
  point: Projection,
  q: bigint,
  dimension: number,
  determinant: Sign = 1,
): SpinLift {
  const vector = signedVectorClass(point.primary, q, point.orientation, dimension, determinant);
  return { ...vector, lift: checkedSign(point.lift, 'Spin lift') };
}

/** Validate the spinor and covering marks before testing signed support. */
export function markedSpinLift(
  q: bigint,
  dimension: number,
): (point: Projection & Pick<SignedSpinClass, 'spinor'>) => SpinLift {
  return (point) => {
    checkedSign(point.spinor, 'Spinor mark');
    return spinLift(point, q, dimension);
  };
}

/** Charge all contributing flags and assignments to the same evaluation limit. */
export function spinTermCounter(limit: number, message: string): () => void {
  let remaining = limit;
  return () => {
    if (--remaining < 0) {
      throw new RangeError(message);
    }
  };
}
