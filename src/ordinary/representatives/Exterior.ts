import { fields, type OrdinaryMatrixField } from './Field.js';
import { table, type Matrix } from './Matrix.js';
import type { OrdinaryMatrixRepresentative } from './Types.js';

/** Materialize an odd-field Clifford lift on the exterior algebra in
 * increasing subset order (least significant bit first). Nonsplit D
 * uses the quadratic splitting field. A half-spin quotient keeps just
 * the parity killed by its specified volume. For Ω and PΩ this returns
 * a matrix on the chosen Spin lift. For regular Spin the two
 * exterior parities carry their respective central characters.
 * The dimension limit applies to the
 * full exterior algebra, before a parity restriction. */
export function ordinarySpinMatrix(
  x: OrdinaryMatrixRepresentative,
  maxDimension: number = 1024,
): { readonly field: OrdinaryMatrixField; readonly matrix: Matrix } {
  const c = x.clifford;
  if (c === undefined) {
    throw new RangeError('Expected an odd-field Clifford representative');
  }
  const n = x.matrix.length,
    r = Math.floor(n / 2),
    size = 2 ** r;
  if (!Number.isSafeInteger(maxDimension) || size > maxDimension || size >= 2 ** 32) {
    throw new RangeError('The exterior basis exceeds the specified dimension limit');
  }
  const q = x.field.order,
    minus = c.nonsplit;
  const tower = fields(q, false);
  let E = tower.base,
    root = 0;
  if (c.nonsplit || c.descent !== undefined) {
    E = tower.over(2);
    root = E.pow(E.generator, (q + 1) / 2);
  }
  // Acting by e is exterior multiplication. Its partner acts by twice
  // contraction. On the anisotropic plane take (e+f/2), sqrt(d)(e-f/2).
  function vector(v: readonly number[], m: Matrix) {
    const result = table(size, () => 0);
    for (let i = 0; i < size; i++) {
      let sign = 1;
      function add(k: number, t: number) {
        const a = E.mul(t, sign);
        if (a === 0) {
          return;
        }
        for (let j = 0; j < size; j++) {
          result[k][j] = E.add(result[k][j], E.mul(a, m[i][j]));
        }
      }
      for (let j = 0; j < r; j++) {
        const bit = 2 ** j,
          occupied = (i & bit) !== 0;
        let coefficient = v[j];
        if (minus && j === r - 1) {
          let t = E.mul(root, v[j + 1]);
          if (occupied) {
            t = E.neg(t);
          }
          coefficient = E.add(coefficient, t);
        } else if (occupied) {
          coefficient = E.mul(2, v[n - 1 - j]);
        }
        add(i ^ bit, coefficient);
        if (occupied) {
          sign = E.neg(sign);
        }
      }
      if (n % 2 !== 0) {
        add(i, v[r]);
      }
    }
    return result;
  }
  let matrix = table(size, (i, j) => Number(i === j) * c.scalar);
  for (let i = c.vectors.length - 1; i >= 0; i--) {
    matrix = vector(c.vectors[i], matrix);
  }
  if (c.descent !== undefined) {
    const t = c.descent.oddScale;
    matrix = matrix.map((row, i) => {
      if ((i.toString(2).split('1').length - 1) % 2 === 1) {
        return row.map((x) => E.mul(x, t));
      }
      return row;
    });
  }
  if (c.volumeIndex !== undefined) {
    // V_0 acts in exterior degree k by (-1)^(k+r/2).
    const parity = (r / 2 + c.volumeIndex) % 2;
    const slots = matrix
      .map((_, i) => i)
      .filter((i) => (i.toString(2).split('1').length - 1) % 2 === parity);
    matrix = slots.map((i) => slots.map((j) => matrix[i][j]));
  }
  if (!minus && c.descent !== undefined) {
    if (matrix.some((row) => row.some((x) => x >= q))) {
      throw new Error('Exterior representation failed rational descent');
    }
    return { field: tower.base.data, matrix };
  }
  return { field: E.data, matrix };
}
