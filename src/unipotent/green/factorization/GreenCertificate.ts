import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { lcm } from '../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import { valueParts } from './GreenPolynomials.js';

/** Bound the degree without spreading a large relative series into a function call. */
export function matrixDegree(matrix: readonly (readonly LaurentPolynomial[])[]): number {
  return matrix.reduce((max, row) => row.reduce((d, p) => Math.max(d, p.degree), max), 0);
}

/**
 * Prove M=P*Y*transpose(P) by exact integer evaluation after clearing denominators.
 * A coefficient-height bound H covers each polynomial in the difference. Evaluation at
 * B>2*H+1 cannot vanish for a nonzero difference: its leading term dominates its tail.
 * The height bound makes this a deterministic certificate for the full polynomial identity.
 */
export function certify(
  matrix: readonly (readonly LaurentPolynomial[])[],
  P: readonly (readonly ValuePolynomial[])[],
  Y: readonly (readonly ValuePolynomial[])[],
): boolean {
  const all = [P, Y],
    den = all.map((m) => m.flat().reduce((d, p) => lcm(d, valueParts(p)[1]), 1n));
  const integers = all.map((m, i) =>
    m.map((row) =>
      row.map((p) => {
        const [n, d] = valueParts(p);

        return n.mul(den[i] / d);
      }),
    ),
  );

  const height = (m: readonly (readonly LaurentPolynomial[])[]) =>
    m.flat().reduce(
      (h, p) =>
        p.coefficients.reduce((h, c) => {
          if (c > h) {
            return c;
          }
          if (-c > h) {
            return -c;
          }
          return h;
        }, h),
      0n,
    );

  const degree = Math.max(matrixDegree(integers[0]), matrixDegree(integers[1])),
    n = BigInt(P.length);
  // Each coefficient of P*Y*P^t has at most n^2*(degree+1)^2 summands.
  // Clearing denominators gives an integer polynomial. At B>2*height+1,
  // its leading nonzero term dominates all lower terms: evaluation is a proof.
  const bound =
    n * n * BigInt(degree + 1) ** 2n * height(integers[0]) ** 2n * height(integers[1]) +
    height(matrix) * den[0] ** 2n * den[1];
  const B = 2n * bound + 3n;
  const [p, y] = integers.map((m) => m.map((row) => row.map((x) => x.evaluate(B).toBigInt()))),
    m = matrix.map((row) => row.map((x) => x.evaluate(B).toBigInt()));
  const py = p.map((row) => y.map((_, j) => row.reduce((s, x, k) => s + x * y[k][j], 0n)));

  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j <= i; j++) {
      if (py[i].reduce((s, x, k) => s + x * p[j][k], 0n) !== m[i][j] * den[0] ** 2n * den[1]) {
        return false;
      }
    }
  }

  return true;
}
