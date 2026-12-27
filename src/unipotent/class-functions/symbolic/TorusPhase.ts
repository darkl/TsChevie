import { q, ZERO, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { multiply, transpose, type Matrix } from '../../../algebra/Matrix.js';

type Columns = readonly (readonly LaurentPolynomial[])[];

/**
 * Pair dual and ordinary chart numerators as Xᵗ(qD−I)AY. The dual lift
 * defines an integral weight on the torus with return D, and A carries
 * the point into that torus. The charts retain their own denominators.
 */
export function torusPhaseNumerator(
  X: Columns,
  Y: Columns,
  D: Matrix,
  A: Matrix,
): LaurentPolynomial[][] {
  const DA = multiply(D, A);
  const points = transpose(Y);
  return transpose(X).map((x) =>
    points.map((y) => {
      let entry = ZERO;
      for (const [i, a] of x.entries()) {
        for (const [j, b] of y.entries()) {
          entry = entry.add(a.mul(q.mul(DA[i][j]).sub(A[i][j])).mul(b));
        }
      }
      return entry;
    }),
  );
}
