import { finiteField } from '../../../FiniteField.js';
import { checkedResidue } from '../signed/SignedSpinDomain.js';
import {
  halfSpinKernel,
  type HalfSpinKernel,
  type SpinImages,
} from '../spin-central/SpinCentre.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';

export type SpinForm = 'split' | 'nonsplit';

/** Common vector frame and odd field branch for class and character families. */
export interface SpinDomain {
  /** Dimension of the orthogonal vector representation. */
  readonly dimension: number;
  /** Witt form in even dimension. Odd dimension uses split. */
  readonly form: SpinForm;
  /** Field size modulo eight. */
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

/** Read a kernel or its fusion data by image name or weight-lattice index. */
export function imageData<T>(data: SpinImages<T>, target: SpinImage): T {
  if (typeof target === 'string') {
    if (target !== 'spin' && target !== 'omega' && target !== 'projectiveOmega') {
      throw new RangeError('Unknown Spin image');
    }
    return data[target];
  }

  return quotientData(data, target.quotient);
}

/** Select an available half-spin kernel, retaining the lattice and volume indices. */
export function quotientData<T>(data: SpinImages<T>, quotient: 0 | 1): T & HalfSpinKernel {
  const kernel = halfSpinKernel(data, quotient);
  if (kernel === undefined) {
    throw new RangeError(
      'Use half-spin quotient 0 or 1 in split dimension divisible by four, at least eight',
    );
  }
  return kernel;
}

/** Verify that the prescribed field belongs to this symbolic branch. */
export function checkField(size: number | bigint, residue: SpinFieldResidue): bigint {
  const { q } = finiteField(size, 0);
  if (q % 8n !== BigInt(residue)) {
    throw new RangeError('Use a field size in the selected residue class modulo eight');
  }
  return q;
}
