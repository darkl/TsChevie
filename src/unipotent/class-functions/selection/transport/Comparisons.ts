import { integer } from '../Exact.js';
import type { SpinDualCoordinate } from '../../irreducible/spin-catalog/DualOrbits.js';
import { spinPartitionSize } from '../../irreducible/signed/SignedSpinDomain.js';
import type { SpinComparisonRequest } from '../spin/Types.js';
import { spinDiagonalCocycle, type SpinDiagonalInput, type SpinDiagonalPair } from './Diagonal.js';
import { spinJordanTransport, type SpinJordanPair } from './Jordan.js';
import {
  cutSize,
  spinJordanDeterminant,
  spinRegularTraceSign,
  type SpinLinearJordanPair,
  type SpinRegularTraceInput,
} from './Regular.js';
import {
  field,
  spinDeterminantSign,
  spinorNorm,
  spinMaximalFamily,
  type SpinIsometry,
  type SpinIsotropicBases,
  type SpinLinearMap,
  type Sign,
} from './Forms.js';

/** A comparison in the marked local space. The requested position
 * specifies which transporter or which pair of isotropic spaces to use. */
export type SpinComparisonGeometry =
  | SpinIsometry
  | SpinIsotropicBases
  | SpinLinearMap
  | SpinJordanPair
  | SpinLinearJordanPair
  | SpinRegularTraceInput
  | SpinDiagonalPair
  | SpinDiagonalInput;

/** Resolve one indicated comparison. In particular the sign of the
 * regular trace itself cannot in general be read from a spinor norm. */
export function geometricSign(
  kind: SpinComparisonRequest['kind'],
  data: SpinComparisonGeometry,
  residue: number,
  dimension: number,
  block?: SpinDualCoordinate,
  regularDegrees?: readonly number[],
): { q: bigint; sign: Sign | 0 } {
  if (kind === 'determinant-cut' && ('matrix' in data || 'actual' in data) && block !== undefined) {
    const { p, f } = field(data.fieldSize);
    if (f % block.degree !== 0) {
      throw new RangeError('Use the full return field of the Levi factor');
    }
    const q = p ** BigInt(f / block.degree);
    if (q % 8n !== BigInt(residue)) {
      throw new RangeError('Use the Levi return over the selected field branch');
    }
    if ('gram' in data !== (block.sign === -1)) {
      throw new RangeError('Use a linear cut for GL and a Hermitian isometry for U');
    }
    const size = 2 * spinPartitionSize(block.first) * (1 + Number(block.sign === -1));
    if ('actual' in data) {
      if (cutSize(data) !== size * f) {
        throw new RangeError('Use the full block for the determinant cut');
      }
      return { q, sign: spinJordanDeterminant(data) };
    }
    if (data.matrix.length !== size * f || 'reference' in data) {
      throw new RangeError('Use the full block for the determinant cut');
    }
    return { q, sign: spinDeterminantSign(data) };
  }
  const q = integer(data.fieldSize);
  if (q % 8n !== BigInt(residue)) {
    throw new RangeError('The transporter must be on the selected field branch');
  }
  if (kind === 'transport' && 'factors' in data) {
    if (
      regularDegrees &&
      (regularDegrees.length !== data.factors.length ||
        data.factors.some(
          (factor, i) =>
            factor.kind !== 'plane' || integer(factor.fieldSize) !== q ** BigInt(regularDegrees[i]),
        ))
    ) {
      throw new RangeError('Use the regular planes over their indicated cycle fields');
    }
    return { q, sign: spinRegularTraceSign(data) };
  }
  if (
    kind === 'diagonal-cocycle' &&
    (('matrix' in data && 'reference' in data) || 'first' in data)
  ) {
    if (data.gram.length !== dimension * field(data.fieldSize).f) {
      throw new RangeError('Use the whole ambient space for the diagonal cocycle');
    }
    return { q, sign: spinDiagonalCocycle(data) };
  }
  if (kind === 'flag-spinor' || kind === 'subgroup-spinor' || kind === 'pullback-spinor') {
    if ('actual' in data && 'gram' in data) {
      return { q, sign: spinorNorm(spinJordanTransport(data)) };
    }
    if ('matrix' in data && 'gram' in data && !('reference' in data)) {
      return { q, sign: spinorNorm(data) };
    }
  }
  if (
    (kind === 'flag-family' ||
      kind === 'maximal-family' ||
      kind === 'positive-family' ||
      kind === 'negative-family') &&
    'image' in data
  ) {
    return { q, sign: spinMaximalFamily(data) };
  }
  throw new RangeError('Incompatible geometry for ' + kind);
}
