import {
  checkedSign,
  signedVectorClass,
  type SignedVectorClass,
} from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinClass } from '../signed/SignedSpinTypes.js';

type Projection = Pick<SignedSpinClass, 'primary' | 'orientation'> & { readonly lift: Sign };

/** A single validated lift shared by the ordinary sum and the ordered difference. */
export interface SpinLift extends SignedVectorClass {
  readonly lift: Sign;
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

/** Charge all contributing flags and assignments to the same evaluation limit. */
export function spinTermCounter(limit: number, message: string): () => void {
  let remaining = limit;
  return () => {
    if (--remaining < 0) {
      throw new RangeError(message);
    }
  };
}
