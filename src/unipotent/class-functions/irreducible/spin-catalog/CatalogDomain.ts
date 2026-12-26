import { finiteField } from '../../../FiniteField.js';
import { checkedResidue } from '../signed/SignedSpinDomain.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';

export type SpinForm = 'split' | 'nonsplit';

export interface SpinDomain {
  readonly dimension: number;
  readonly form: SpinForm;
  readonly residue: SpinFieldResidue;
}

/** Finite images of Spin. The quotient index is the half-spin weight-lattice index η. */
export type SpinImage = 'spin' | 'omega' | 'projectiveOmega' | { readonly quotient: 0 | 1 };

/** Check the common B/D vector frame and congruence branch. */
export function spinDomain(
  dimension: number,
  residue: SpinFieldResidue,
  form: SpinForm,
): SpinDomain {
  checkedResidue(residue);
  if (
    !Number.isSafeInteger(dimension) ||
    dimension < 3 ||
    (form !== 'split' && form !== 'nonsplit') ||
    (dimension % 2 !== 0 && form !== 'split')
  ) {
    throw new RangeError('Supply a vector dimension at least three and a compatible Witt form');
  }

  return { dimension, residue, form };
}

/** Check the lattice before filtering either classes or characters. */
export function checkImage({ dimension, form }: SpinDomain, target: SpinImage): void {
  if (typeof target === 'string') {
    if (!['spin', 'omega', 'projectiveOmega'].includes(target)) {
      throw new RangeError('Unknown Spin image');
    }
    return;
  }
  const index = target.quotient;
  if (dimension < 8 || dimension % 4 !== 0 || form !== 'split' || (index !== 0 && index !== 1)) {
    throw new RangeError(
      'Use half-spin quotient 0 or 1 in split dimension divisible by four, at least eight',
    );
  }
}

/** Verify that the prescribed field belongs to this symbolic branch. */
export function checkField(size: number | bigint, residue: SpinFieldResidue): bigint {
  const { q } = finiteField(size, 0);
  if (q % 8n !== BigInt(residue)) {
    throw new RangeError('Use a field size in the selected residue class modulo eight');
  }
  return q;
}
