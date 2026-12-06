import { expect, it } from 'vitest';
import { greenFactorization } from '../src/unipotent/green/GreenKernel.js';
import { q, ONE, ZERO } from '../src/algebra/LaurentPolynomial.js';
it('interpolates a block factorization with rational coefficients exactly', () => {
  const m = [
    [q.pow(4).mul(2), ZERO, q.pow(2).mul(2)],
    [ZERO, q.pow(4).mul(4), q.pow(3).mul(2)],
    [q.pow(2).mul(2), q.pow(3).mul(2), q.pow(2).add(3)],
  ] as const;
  const { X, Y } = greenFactorization(m, [2, 2, 0], 4);
  expect(X[2].map(String)).toEqual(['1', '(q)/2', '1']);
  expect(Y[2][2].equals(1)).toBe(true);
  expect(Y[0][0].equals(2)).toBe(true);
});
it('rejects invalid normalization and nonsymmetric inputs', () => {
  expect(() => greenFactorization([[ONE]], [0], -1)).toThrow(/degree/i);
  expect(() =>
    greenFactorization(
      [
        [ONE, q],
        [ZERO, ONE],
      ],
      [0, 0],
      2,
    ),
  ).toThrow(/symmetric/i);
});
it('skips singular interpolation nodes', () => {
  const { X, Y } = greenFactorization(
    [
      [q.sub(2), q.sub(2)],
      [q.sub(2), q.sub(2).add(1)],
    ],
    [0, 0],
    1,
  );
  expect(X[0][0].equals(1)).toBe(true);
  expect(Y[1][1].equals(q.sub(1))).toBe(true);
});

it('reconstructs coefficients larger than the initial residue field', () => {
  const { X, Y } = greenFactorization(
    [
      [ONE, q.mul(1000000000n)],
      [q.mul(1000000000n), q.pow(2).mul(1000000000000000000n).add(7)],
    ],
    [0, 0],
    2,
  );
  expect(X[1][1].equals(1)).toBe(true);
  expect(Y[0][1].equals(q.mul(1000000000n))).toBe(true);
});
it('rejects a degree bound missing the prescribed diagonal and a singular pairing', () => {
  expect(() => greenFactorization([[ONE]], [1], 0)).toThrow(/degree/);
  expect(() => greenFactorization([[ZERO]], [0], 0)).toThrow(/Singular/);
});
