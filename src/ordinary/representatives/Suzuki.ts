import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../index.js';
import { fields, type Field } from './Field.js';
import { identity, matrices, reversal, table } from './Matrix.js';
import { checkSpectrum } from './Spectrum.js';
import type { OrdinaryMatrixRepresentative } from './Types.js';

/** Lower Sylow group in the antidiagonal symplectic frame.
 * The positive order-four reference is S(1,0). */
function sylow(b: Field, theta: number, x: number, y: number) {
  const { pow, mul, add } = b,
    z = pow(x, theta);
  return [
    [1, 0, 0, 0],
    [x, 1, 0, 0],
    [add(mul(x, z), y), z, 1, 0],
    [add(add(pow(x, theta + 2), mul(x, y)), pow(y, theta)), y, x, 1],
  ];
}

/** The four conjugate eigenvalues on a nonsplit torus have trace
 * c. The element S(0,c^(theta/2)) w has polynomial
 * X^4+c X^3+c^theta X^2+c X+1. Check it against the selected orbit. */
export function suzukiRepresentative(
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const tower = fields(q, false),
    b = tower.base,
    a = matrices(b);
  const theta = Math.sqrt(2 * q),
    gram = reversal(4);
  let unipotent = identity(4),
    semisimple = identity(4);
  const [k] = point.parameters.values.map(BigInt);
  switch (f.label) {
    case '1':
      break;
    case 'involution':
      unipotent = sylow(b, theta, 0, 1);
      break;
    case '+':
      unipotent = sylow(b, theta, 1, 0);
      break;
    case '-':
      unipotent = sylow(b, theta, 1, 1);
      break;
    case 'split': {
      const t = b.pow(b.generator, k);
      semisimple = table(
        4,
        (i, j) => Number(i === j) * b.pow(t, [theta + 1, 1, -1, -1 - theta][i]),
      );
      break;
    }
    case 'plus':
    case 'minus': {
      let m = q + 1 + theta;
      if (f.label === 'minus') {
        m = q + 1 - theta;
      }
      const E = tower.over(4),
        e = [1, 0, 0, 0, 0];
      let z = E.pow(E.generator, k * BigInt((E.size - 1) / m));
      for (let i = 1; i <= 4; i++) {
        for (let j = i; j > 0; j--) {
          e[j] = E.add(e[j], E.mul(e[j - 1], z));
        }
        z = E.pow(z, q);
      }
      if (e.some((t) => t >= q)) {
        throw new Error('Nonrational Suzuki spectrum');
      }
      semisimple = a.times(sylow(b, theta, 0, b.pow(e[1], theta / 2)), gram);
      checkSpectrum(b, semisimple, e);
      break;
    }
    default:
      throw new RangeError('Unknown Suzuki class');
  }
  const matrix = a.times(semisimple, unipotent);
  a.checkForm(matrix, gram);
  return {
    kind: 'matrix',
    matrix,
    semisimple,
    unipotent,
    determinant: a.solve(matrix).determinant,
    gram,
    point,
    field: b.data,
    primary: [],
  };
}
