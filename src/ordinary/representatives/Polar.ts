import type { OrdinaryMatrixRepresentative } from './Types.js';
import { fields } from './Field.js';
import { matrices, table, equal, type Matrix } from './Matrix.js';

/** Lift a symplectic isometry A to Q(c,w)=c²+Q0(w). The difference
 * Q0(Aw)+Q0(w) has trivial polar form, so its unique square root is
 * linear and determined by its values on the coordinate vectors.
 * The radical occupies the middle position of the Witt basis. */
export function polarLift(base: OrdinaryMatrixRepresentative): OrdinaryMatrixRepresentative {
  const q = base.field.order;
  const b = fields(q, false).base;
  const n = base.matrix.length + 1,
    r = (n - 1) / 2;
  const a = matrices(b);
  const gram = table(n, (i, j) => Number(i + j === n - 1 && i !== r));
  const quadratic = table(n, (i, j) => Number(i + j === n - 1 && i <= r));
  function column(m: Matrix, j: number) {
    let x = 0;
    for (let i = 0; i < r; i++) {
      x = b.add(x, b.mul(m[i][j], m[m.length - 1 - i][j]));
    }
    return x;
  }
  function drop(i: number) {
    return i - Number(i > r);
  }
  function lift(m: Matrix) {
    const result = table(n, (i, j) => {
      if (j === r) {
        return Number(i === r);
      }
      if (i === r) {
        return b.pow(column(m, drop(j)), q / 2);
      }
      return m[drop(i)][drop(j)];
    });
    a.checkForm(result, gram);
    for (let j = 0; j < n; j++) {
      const t = b.add(column(result, j), b.mul(result[r][j], result[r][j]));
      if (t !== Number(j === r)) {
        throw new Error('Invalid quadratic lift');
      }
    }
    return result;
  }
  const matrix = lift(base.matrix),
    semisimple = lift(base.semisimple),
    unipotent = lift(base.unipotent);
  if (
    !equal(a.times(semisimple, unipotent), matrix) ||
    !equal(a.times(unipotent, semisimple), matrix)
  ) {
    throw new Error('The polar Jordan factors disagree');
  }
  const primary = [...base.primary];
  const i = primary.findIndex((p) => p.sign === undefined && p.turn === '0');
  if (i >= 0) {
    primary[i] = { ...primary[i], partition: [...primary[i].partition, 1] };
  } else {
    primary.unshift({ degree: 1, turn: '0', partition: [1] });
  }
  return { ...base, matrix, semisimple, unipotent, gram, quadratic, primary };
}
