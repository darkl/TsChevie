import type {
  OrdinaryMark,
  OrdinaryFamily,
  OrdinaryFamilyPoint,
  OrdinaryOrthogonalGroup,
} from '../index.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { fields } from './Field.js';
import { matrices, type Matrix } from './Matrix.js';
import type { OrdinaryMatrixRepresentative } from './Types.js';

type Fixed = Extract<OrdinaryMark, { kind: 'block' }>;

/** Invert the component masks of ReturnPoint in increasing order of odd
 * lengths. In the ambient w_(2n+1) frame the signed determinant is one.
 * The last determinant is fixed by the Witt type, also on a negative space. */
export function oddPrimitiveSigns(m: Fixed, q: number): number[] {
  const odd = m.partition.filter((j) => j % 2 !== 0);
  const parts = [...new Set(odd)].sort((a, b) => a - b);
  const count = parts.length;
  const c = m.componentIndex ?? 0;
  const bits = Array.from(
    { length: Math.max(0, count - 1) },
    (_, i) => Math.floor(c / 2 ** (count - 2 - i)) % 2,
  );
  if (odd.length === count && count === 3) {
    const [x, y] = bits;
    bits.splice(0, 2, x ^ y, x);
  }
  if (odd.length === count && count === 4) {
    const [x, y, z] = bits;
    bits.splice(0, 3, x ^ y ^ z, x ^ y, x);
  }
  const minus = (-1) ** ((q - 1) / 2);
  let determinant = minus ** m.rank;
  if (m.discriminantSign === -1 || m.form === 'nonsplit') {
    determinant = -determinant;
  }
  const result: number[] = [];
  let prior = 0;
  for (const [index, j] of parts.entries()) {
    if (index === count - 1) {
      result.push(determinant);
      break;
    }
    const r = odd.filter((d) => d === j).length;
    const exponent = r * ((j - 1) / 2 + prior) + (r * (r - 1)) / 2;
    let sign = minus ** exponent * (m.discriminantSign ?? 1) ** r * (-1) ** bits[index];
    if (index === 0 && m.form === 'nonsplit') {
      sign = -sign;
    }
    result.push(sign);
    determinant *= sign;
    prior += r;
  }
  return result;
}

/** In odd dimension SO times the scalar torus is GO. The central
 * sign of O and the finite scalar kernels have separate meanings. */
export function oddRepresentative(
  group: OrdinaryOrthogonalGroup,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
  base: OrdinaryMatrixRepresentative,
): OrdinaryMatrixRepresentative {
  const b = fields(q, false).base;
  let t = turn(point.point.eigenvalues?.c ?? 0);
  if (f.marks.some((m) => m.kind === 'central-scalar' && m.sign === -1)) {
    t = turn('1/2');
  }
  const c = b.at(t);
  function scale(x: Matrix) {
    return x.map((r) => r.map((v) => b.mul(c, v)));
  }
  const matrix = scale(base.matrix),
    semisimple = scale(base.semisimple);
  const multiplier = b.mul(c, c),
    determinant = b.pow(c, group.dimension);
  const a = matrices(b);
  a.checkForm(matrix, base.gram!, multiplier);
  if (a.solve(matrix).determinant !== determinant) {
    throw new Error('Invalid orthogonal scalar lift');
  }
  const primary = base.primary.map((p) => ({ ...p, turn: String(moduloOne(turn(p.turn).add(t))) }));
  const result = { ...base, matrix, semisimple, multiplier, determinant, primary };
  if (group.group === 'PGO') {
    return { ...result, quotient: { kernel: 'scalars', stabilizer: 1 } };
  }
  if (group.group === 'PO-image') {
    return { ...result, quotient: { kernel: 'sign', stabilizer: 1 } };
  }
  return result;
}
