// The block factorization and normalizations follow MIT Chevie.jl src/Ucl.jl
// and GenLinearAlgebra.jl. Copyright (c) 2025 Jean Michel and contributors.
// Finite-field sampling and rational reconstruction support the certified Green kernel.
import { Rational, gcd } from '../../../algebra/Rational.js';

// Finite-field operations use exact safe integers. A bound on every product
// and sum is checked for each prime; reduction precedes the next operation.
/** Canonical residues modulo a prime whose safe-integer product bound is checked by GreenKernel. */
export class PrimeField {
  /** Use the prime selected after the Green solver checks exact machine-arithmetic bounds. */
  constructor(readonly p: number) {}

  /** Add two canonical residues modulo p. */
  add(a: number, b: number): number {
    return (a + b) % this.p;
  }

  /** Subtract two canonical residues, returning the representative in [0,p). */
  sub(a: number, b: number): number {
    return (a - b + this.p) % this.p;
  }

  /** Multiply canonical residues within the solver's verified exact-integer bound. */
  mul(a: number, b: number): number {
    return (a * b) % this.p;
  }

  /** Compute a nonnegative integer power by repeated squaring modulo p. */
  pow(a: number, n: number): number {
    let r = 1;

    while (n !== 0) {
      if (n % 2 !== 0) {
        r = this.mul(r, a);
      }

      a = this.mul(a, a);
      n = Math.floor(n / 2);
    }

    return r;
  }

  /** Invert a nonzero residue by Fermat's theorem; zero marks a singular interpolation node. */
  inv(a: number): number {
    if (a === 0) {
      throw new Error('singular node');
    }

    return this.pow(a, this.p - 2);
  }
}

/** Test an integer candidate by exact trial division before constructing an interpolation field. */
export function prime(n: number): boolean {
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      return false;
    }
  }

  return n > 1;
}

/** Return the canonical bigint modular inverse; throw Error when the residue is not invertible. */
export function inverse(a: bigint, m: bigint): bigint {
  let b = m,
    u = 1n,
    v = 0n;
  a = ((a % m) + m) % m;

  while (b !== 0n) {
    const t = a / b;
    [a, b] = [b, a - t * b];
    [u, v] = [v, u - t * v];
  }

  if (a !== 1n) {
    throw new Error('Noninvertible residue');
  }

  return ((u % m) + m) % m;
}

/**
 * Recover a reduced a/b congruent to x modulo m by the extended Euclidean algorithm.
 * The numerator and denominator must lie within the uniqueness bounds 2*a^2<=m,
 * 2*b^2<=m. Failure to meet them means more CRT primes are needed.
 */
export function reconstruct(x: bigint, m: bigint): Rational | undefined {
  let a = m,
    b = x,
    u = 0n,
    v = 1n;

  while (2n * b * b > m) {
    const q = a / b;
    [a, b] = [b, a - q * b];
    [u, v] = [v, u - q * v];
  }

  if (v === 0n || 2n * v * v > m || gcd(b, v) !== 1n) {
    return undefined;
  }

  return new Rational(b, v);
}

/**
 * Block elimination at one nonsingular q in F_p, in decreasing Springer dimension.
 * S is the remaining Schur complement. Each block sets Y=S_block/(q^b*q^b),
 * then computes the lower part of X and removes its contribution from S.
 * Diagonal blocks of X are q^b times the identity; no pivot may cross a dimension block.
 */
export function modularFactor(
  matrix: number[][],
  b: readonly number[],
  groups: readonly number[][],
  x: number,
  f: PrimeField,
): number[] {
  const n = b.length,
    S = matrix.map((row) => [...row]),
    P = Array.from({ length: n }, () => Array<number>(n).fill(0)),
    Y = P.map((row) => [...row]);
  const scales = b.map((e) => f.pow(x, e));

  for (let i = 0; i < n; i++) {
    P[i][i] = scales[i];
  }

  for (const block of groups) {
    const k = block.length,
      last = Math.max(...block),
      below = Array.from({ length: n - last - 1 }, (_, i) => last + i + 1);
    const inverse = block.map((r, i) => [
      ...block.map((c) => S[r][c]),
      ...block.map((_, j) => (i === j ? 1 : 0)),
    ]);

    for (let c = 0; c < k; c++) {
      const pivot = inverse.findIndex((row, i) => i >= c && row[c] !== 0);

      if (pivot < 0) {
        throw new Error('singular node');
      }

      [inverse[c], inverse[pivot]] = [inverse[pivot], inverse[c]];
      const inv = f.inv(inverse[c][c]);
      inverse[c] = inverse[c].map((v) => f.mul(v, inv));

      for (let r = 0; r < k; r++) {
        if (r !== c) {
          const v = inverse[r][c];

          for (let j = 0; j < 2 * k; j++) {
            inverse[r][j] = f.sub(inverse[r][j], f.mul(v, inverse[c][j]));
          }
        }
      }
    }

    for (const r of block) {
      for (const c of block) {
        Y[r][c] = f.mul(S[r][c], f.inv(f.mul(scales[r], scales[c])));
      }
    }

    const lower = below.map((r) =>
      block.map((_, c) =>
        block.reduce((sum, j, h) => f.add(sum, f.mul(S[r][j], inverse[h][k + c])), 0),
      ),
    );

    for (let i = 0; i < below.length; i++) {
      for (let j = 0; j < k; j++) {
        P[below[i]][block[j]] = f.mul(lower[i][j], scales[block[j]]);
      }
    }

    for (let i = 0; i < below.length; i++) {
      for (let j = 0; j <= i; j++) {
        const r = below[i],
          c = below[j];
        let v = S[r][c];

        for (let h = 0; h < k; h++) {
          v = f.sub(v, f.mul(lower[i][h], S[c][block[h]]));
        }

        S[r][c] = S[c][r] = v;
      }
    }
  }

  return [...P.flat(), ...Y.flat()];
}

/**
 * Recover all matrix-entry coefficient vectors from the same distinct finite-field nodes.
 * Backward divided differences prevent overwriting the preceding order. The Newton basis
 * prod_{h<j}(q-node[h]) is then expanded once per order for every entry.
 */
export function interpolate(nodes: number[], values: number[][], f: PrimeField): number[][] {
  const count = nodes.length,
    width = values[0].length,
    dd = values.map((row) => [...row]);

  for (let order = 1; order < count; order++) {
    for (let j = count - 1; j >= order; j--) {
      const inv = f.inv(f.sub(nodes[j], nodes[j - order]));

      for (let k = 0; k < width; k++) {
        dd[j][k] = f.mul(f.sub(dd[j][k], dd[j - 1][k]), inv);
      }
    }
  }

  const result = Array.from({ length: width }, () => Array<number>(count).fill(0));
  let basis = [1];

  for (let j = 0; j < count; j++) {
    for (let k = 0; k < width; k++) {
      if (dd[j][k] !== 0) {
        for (let e = 0; e < basis.length; e++) {
          result[k][e] = f.add(result[k][e], f.mul(dd[j][k], basis[e]));
        }
      }
    }

    const next = Array<number>(basis.length + 1).fill(0);

    for (let e = 0; e < basis.length; e++) {
      next[e] = f.sub(next[e], f.mul(nodes[j], basis[e]));
      next[e + 1] = f.add(next[e + 1], basis[e]);
    }

    basis = next;
  }

  return result;
}
