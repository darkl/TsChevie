import { integer, type NativePoint } from '../Exact.js';
import type { Prepared } from '../Selection.js';
import type { OddE7Column } from '../../irreducible/e7/odd/Columns.js';
import { tripleComparison, type OddE7TripleTransports } from './E7Triples.js';
import type { SpinDualCoordinate } from '../../irreducible/spin-catalog/DualOrbits.js';
import { spinPartitionSize } from '../../irreducible/signed/SignedSpinDomain.js';
import type { SpinComparisonRequest } from '../spin/Types.js';
import { spinCliffordTransport, type SpinCliffordInput } from './Clifford.js';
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
  spinCayleyClass,
  spinDeterminantSign,
  spinorNorm,
  spinMaximalFamily,
  type SpinJordanInput,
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

/** A proper transporter suffices for the spinor coordinate. Clifford
 * words in the same space additionally determine the kernel translate. */
export interface OddE7Transports {
  readonly fieldSize: number | string;
  /** Two systems, ordered as in the selected column after central translation. */
  readonly triples?: OddE7TripleTransports;
  readonly lifting?: {
    readonly positive?: SpinJordanInput;
    readonly negative?: SpinJordanInput;
    readonly transporter?: SpinIsometry | SpinCliffordInput;
  };
  readonly nonlifting?: {
    /** One (5,1) space over the quadratic extension. */
    readonly primitive?: SpinJordanInput;
    readonly transporter?: SpinIsometry | SpinCliffordInput;
  };
}

/** Keep matrix-derived comparisons tied to their actual field. */
export function withComparisonField(value: Prepared, q?: bigint): Prepared {
  if (q === undefined) {
    return value;
  }
  return {
    ...value,
    specialize(point: NativePoint) {
      if (point.fieldSize !== q) {
        throw new RangeError('Use the same field as the marked geometry');
      }
      return value.specialize(point);
    },
  };
}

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

function primitive(data: SpinJordanInput, q: bigint): Sign {
  if (integer(data.fieldSize) !== q) {
    throw new RangeError('Wrong field on the transported six-space');
  }
  const { partition, signs } = spinCayleyClass(data);
  if (partition.join() !== '5,1' || signs[0] !== signs[1]) {
    throw new RangeError('The two (5,1) primitive lines must have the same sign');
  }
  return signs[0];
}

/** Apply the two independent D₆ transports before diagonal conjugation.
 * A missing position remains available for the ordinary comparison API. */
export function e7TransportAnswers(
  data: OddE7Transports,
  residue: number,
  column: OddE7Column,
): Readonly<Record<string, Sign>> {
  const { lifting, nonlifting } = data;
  const q = integer(data.fieldSize);
  if (q % 12n !== BigInt(residue)) {
    throw new RangeError('Use the selected odd E₇ field branch');
  }
  const { f } = field(data.fieldSize);
  const answers: Record<string, Sign> = {};
  if (data.triples !== undefined) {
    answers.tripleComparison = tripleComparison(column, data.triples, q);
  }
  if (lifting?.positive) {
    answers['lifting.positive'] = primitive(lifting.positive, q);
  }
  if (lifting?.negative) {
    answers['lifting.negative'] = primitive(lifting.negative, q);
  }
  if (nonlifting?.primitive) {
    answers['nonlifting.primitive'] = primitive(nonlifting.primitive, q * q);
  }
  for (const key of ['lifting', 'nonlifting'] as const) {
    const x = data[key]?.transporter;
    if (!x) {
      continue;
    }
    if (integer(x.fieldSize) !== q || x.gram.length !== 12 * f) {
      throw new RangeError('Use the twelve-dimensional D₆ transporter over the selected field');
    }
    if ('reference' in x && 'actual' in x) {
      const { spinor, lift } = spinCliffordTransport(x);
      answers[key + '.spinor'] = spinor;
      answers[key + '.lift'] = lift;
    } else {
      answers[key + '.spinor'] = spinorNorm(x);
    }
  }
  if (Object.keys(answers).length === 0) {
    throw new RangeError('Supply the two triple transports, a D₆ transporter or a (5,1) space');
  }
  return answers;
}
