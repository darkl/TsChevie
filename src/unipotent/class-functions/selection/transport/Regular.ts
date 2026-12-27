import { bigIdentity, transpose, type BigMatrix } from '../../../../algebra/Matrix.js';
import {
  apply,
  field,
  kernel,
  multiply,
  operator,
  reduce,
  sign,
  spinCayleyClass,
  spinorNorm,
  type Sign,
  type SpinJordanOperator,
} from './Forms.js';
import { spinJordanTransport, type SpinJordanPair } from './Jordan.js';

/** Two operators on the same linear space, after removing semisimple scalars. */
export interface SpinLinearJordanPair {
  readonly fieldSize: number | string;
  readonly reference: SpinJordanOperator;
  readonly actual: SpinJordanOperator;
}

function order(x: SpinJordanOperator): number {
  if ('unipotent' in x) {
    return x.unipotent.length;
  }
  return x.cayley.length;
}

export function cutSize(data: SpinLinearJordanPair): number {
  return order(data.reference);
}

// Lift a basis of each K_j/(K_{j−1}+L K_{j+1}), K_j=ker L^j.
// The ordering within each length and the choice of lifts can change
// the determinant only by a j-th power. This also works over F_p.
function frame(L: BigMatrix, p: bigint, f: number) {
  const n = L.length;
  const kernels: BigMatrix[] = [[]];
  let power = bigIdentity(n);
  for (let j = 1; j <= n / f; j++) {
    power = multiply(power, L, p);
    const K = kernel(power, p);
    kernels.push(K);
    if (K.length === n) {
      kernels.push(K);
      break;
    }
  }
  if (kernels[kernels.length - 1].length !== n) {
    throw new RangeError('Use a nilpotent Cayley operator');
  }
  const partition: number[] = [];
  const rows: BigMatrix = [];
  for (let j = kernels.length - 2; j > 0; j--) {
    const K = kernels[j];
    const prior = [...kernels[j - 1], ...kernels[j + 1].map((v) => apply(L, v, p))];
    const { pivot } = reduce(transpose([...prior, ...K]), p);
    const top = pivot.filter((i) => i >= prior.length);
    if (top.length % f !== 0 || (top.length > 0 && j % 2 !== 0)) {
      throw new RangeError('Use complete rational even chains for the determinant comparison');
    }
    for (const i of top) {
      partition.push(j);
      let v = K[i - prior.length];
      for (let k = 0; k < j; k++) {
        rows.push(v);
        v = apply(L, v, p);
      }
    }
  }
  return { partition, orientation: sign(rows, p, 1) };
}

/** Quadratic determinant of the change from a reference even Jordan
 * class to its image. With gram, give the underlying quadratic space
 * of a Hermitian return and two unitary Jordan operators. For GL use
 * the full linear block. No field generator or conjugator is required.
 * @throws RangeError on odd chains, different partitions or incompatible ends. */
export function spinJordanDeterminant(input: SpinLinearJordanPair | SpinJordanPair): Sign {
  const { p, f } = field(input.fieldSize);
  const { reference, actual } = input;
  const n = cutSize(input);
  if (n === 0 || n % (2 * f) !== 0 || order(actual) !== n) {
    throw new RangeError('Supply two operators in one even-dimensional space');
  }
  if ('gram' in input) {
    const { gram, fieldSize } = input;
    const { partition } = spinCayleyClass({ fieldSize, gram, ...reference });
    if (n % (4 * f) !== 0 || partition.some((j) => j % 2 !== 0)) {
      throw new RangeError('Use even Hermitian chains');
    }
    // The two restricted operators still have only even chains. Their
    // entire orthogonal centralizer is spinor-trivial, so *any* proper
    // intertwiner over F_p gives the sign of the unitary conjugator.
    const h = spinJordanTransport({ fieldSize: String(p), gram, reference, actual });
    return spinorNorm(h);
  }
  const x = frame(operator(reference, n, p), p, f);
  const y = frame(operator(actual, n, p), p, f);
  if (x.partition.join() !== y.partition.join()) {
    throw new RangeError('Use the same Jordan partition for the determinant comparison');
  }
  return (x.orientation * y.orientation) as Sign;
}

/** A returned regular plane (linear or Hermitian), regular vector
 * four-space, or a residual reference with spinor character. */
export type SpinRegularFactor =
  | ({ readonly kind: 'plane' } & (SpinLinearJordanPair | SpinJordanPair))
  | ({ readonly kind: 'vector' | 'spinor' } & SpinJordanPair);

/** One entry per returned factor in the already transported inducing Levi. */
export interface SpinRegularTraceInput {
  readonly fieldSize: number | string;
  readonly factors: readonly SpinRegularFactor[];
}

/** Rank-one comparison of two regular transvections over the return field. */
export function planeSign(pair: SpinLinearJordanPair | SpinJordanPair): Sign {
  const { f } = field(pair.fieldSize);
  if (cutSize(pair) !== 2 * f * (1 + Number('gram' in pair))) {
    throw new RangeError('Use a regular plane over its return field');
  }
  return spinJordanDeterminant(pair);
}

function local(point: SpinRegularFactor): Sign {
  if (point.kind === 'plane') {
    return planeSign(point);
  }
  if (point.kind === 'spinor') {
    return spinorNorm(spinJordanTransport(point));
  }
  if (point.kind !== 'vector') {
    throw new RangeError('Unknown regular trace factor');
  }
  const { fieldSize, gram } = point;
  function line(x: SpinJordanOperator) {
    const data = spinCayleyClass({ fieldSize, gram, ...x });
    if (data.partition.join() !== '3,1') {
      throw new RangeError('Use a regular four-space of partition (3,1)');
    }
    return data.signs[0];
  }
  return (line(point.reference) * line(point.actual)) as Sign;
}

/** Evaluate the quadratic regular mark on the transported tuple of local
 * references. Compare once per cycle, over its full return field. This
 * does not choose embeddings of the Levi or a primitive fourth root.
 * @throws RangeError on a missing factor or incompatible field. */
export function spinRegularTraceSign(input: SpinRegularTraceInput): Sign {
  const { p, f } = field(input.fieldSize);
  if (input.factors.length === 0) {
    throw new RangeError('Supply the returned regular factors');
  }
  let result = 1;
  for (const factor of input.factors) {
    const target = field(factor.fieldSize);
    if (target.p !== p || target.f % f !== 0) {
      throw new RangeError('Use a return field extension of the selected base');
    }
    result *= local(factor);
  }
  return result as Sign;
}
