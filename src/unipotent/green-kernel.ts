// The block factorization and normalizations follow MIT Chevie.jl src/Ucl.jl
// and GenLinearAlgebra.jl. Copyright (c) 2025 Jean Michel and contributors.
// Interpolation, rational reconstruction and the exact certificate are implemented here.
import { LaurentPolynomial, ZERO } from '../algebra/polynomial.js';
import { RationalLaurentPolynomial, type ValuePolynomial } from '../algebra/rational-polynomial.js';
import { Rational, lcm, gcd } from '../algebra/rational.js';

export interface GreenFactorization {
  /** Character-sheaf values on local systems, with diagonal q^dimBu. */
  readonly X: readonly (readonly ValuePolynomial[])[];
  /** Unnormalized scalar products of the local-system functions. */
  readonly Y: readonly (readonly ValuePolynomial[])[];
}
export interface WeylCharacterData {
  readonly characters: readonly (readonly bigint[])[];
  readonly classSizes: readonly bigint[];
  readonly order: bigint;
  readonly gradedRegular: readonly LaurentPolynomial[];
}
/** q^exponent times the graded regular pairing, including the determinant twist. */
export function greenPairing(
  data: WeylCharacterData,
  exponent: number,
): readonly (readonly LaurentPolynomial[])[] {
  return data.characters
    .map((row, i) =>
      data.characters.map((other, j) => {
        if (j > i) return ZERO;
        let value = ZERO;
        for (let c = 0; c < data.classSizes.length; c++)
          value = value.add(data.gradedRegular[c].mul(row[c] * other[c] * data.classSizes[c]));
        return value.divExact(data.order).shift(exponent);
      }),
    )
    .map((row, i, all) => row.map((v, j) => (j > i ? all[j][i] : v)));
}
// Finite-field operations use exact safe integers. A bound on every product
// and sum is checked for each prime; reduction precedes the next operation.
class PrimeField {
  constructor(readonly p: number) {}
  add(a: number, b: number): number {
    return (a + b) % this.p;
  }
  sub(a: number, b: number): number {
    return (a - b + this.p) % this.p;
  }
  mul(a: number, b: number): number {
    return (a * b) % this.p;
  }
  pow(a: number, n: number): number {
    let r = 1;
    while (n) {
      if (n % 2) r = this.mul(r, a);
      a = this.mul(a, a);
      n = Math.floor(n / 2);
    }
    return r;
  }
  inv(a: number): number {
    if (a === 0) throw new Error('singular node');
    return this.pow(a, this.p - 2);
  }
}
function prime(n: number): boolean {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return n > 1;
}
function inverse(a: bigint, m: bigint): bigint {
  let b = m,
    u = 1n,
    v = 0n;
  a = ((a % m) + m) % m;
  while (b) {
    const t = a / b;
    [a, b] = [b, a - t * b];
    [u, v] = [v, u - t * v];
  }
  if (a !== 1n) throw new Error('Noninvertible residue');
  return ((u % m) + m) % m;
}
function reconstruct(x: bigint, m: bigint): Rational | undefined {
  let a = m,
    b = x,
    u = 0n,
    v = 1n;
  while (2n * b * b > m) {
    const q = a / b;
    [a, b] = [b, a - q * b];
    [u, v] = [v, u - q * v];
  }
  if (v === 0n || 2n * v * v > m || gcd(b, v) !== 1n) return undefined;
  return new Rational(b, v);
}
function modularFactor(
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
  for (let i = 0; i < n; i++) P[i][i] = scales[i];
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
      if (pivot < 0) throw new Error('singular node');
      [inverse[c], inverse[pivot]] = [inverse[pivot], inverse[c]];
      const inv = f.inv(inverse[c][c]);
      inverse[c] = inverse[c].map((v) => f.mul(v, inv));
      for (let r = 0; r < k; r++)
        if (r !== c) {
          const v = inverse[r][c];
          for (let j = 0; j < 2 * k; j++)
            inverse[r][j] = f.sub(inverse[r][j], f.mul(v, inverse[c][j]));
        }
    }
    for (const r of block)
      for (const c of block) Y[r][c] = f.mul(S[r][c], f.inv(f.mul(scales[r], scales[c])));
    const lower = below.map((r) =>
      block.map((_, c) =>
        block.reduce((sum, j, h) => f.add(sum, f.mul(S[r][j], inverse[h][k + c])), 0),
      ),
    );
    for (let i = 0; i < below.length; i++)
      for (let j = 0; j < k; j++) P[below[i]][block[j]] = f.mul(lower[i][j], scales[block[j]]);
    for (let i = 0; i < below.length; i++)
      for (let j = 0; j <= i; j++) {
        const r = below[i],
          c = below[j];
        let v = S[r][c];
        for (let h = 0; h < k; h++) v = f.sub(v, f.mul(lower[i][h], S[c][block[h]]));
        S[r][c] = S[c][r] = v;
      }
  }
  return [...P.flat(), ...Y.flat()];
}
function interpolate(nodes: number[], values: number[][], f: PrimeField): number[][] {
  const count = nodes.length,
    width = values[0].length,
    dd = values.map((row) => [...row]);
  for (let order = 1; order < count; order++)
    for (let j = count - 1; j >= order; j--) {
      const inv = f.inv(f.sub(nodes[j], nodes[j - order]));
      for (let k = 0; k < width; k++) dd[j][k] = f.mul(f.sub(dd[j][k], dd[j - 1][k]), inv);
    }
  const result = Array.from({ length: width }, () => Array<number>(count).fill(0));
  let basis = [1];
  for (let j = 0; j < count; j++) {
    for (let k = 0; k < width; k++)
      if (dd[j][k])
        for (let e = 0; e < basis.length; e++)
          result[k][e] = f.add(result[k][e], f.mul(dd[j][k], basis[e]));
    const next = Array<number>(basis.length + 1).fill(0);
    for (let e = 0; e < basis.length; e++) {
      next[e] = f.sub(next[e], f.mul(nodes[j], basis[e]));
      next[e + 1] = f.add(next[e + 1], basis[e]);
    }
    basis = next;
  }
  return result;
}
function polynomial(coefficients: readonly Rational[]): ValuePolynomial {
  const denominator = coefficients.reduce((d, c) => lcm(d, c.denominator), 1n),
    num = new LaurentPolynomial(
      coefficients.map((c) => c.numerator * (denominator / c.denominator)),
    );
  return denominator === 1n ? num : new RationalLaurentPolynomial(num, denominator);
}
function parts(p: ValuePolynomial): [LaurentPolynomial, bigint] {
  return p instanceof RationalLaurentPolynomial ? [p.numerator, p.denominator] : [p, 1n];
}
function certify(
  matrix: readonly (readonly LaurentPolynomial[])[],
  P: ValuePolynomial[][],
  Y: ValuePolynomial[][],
): boolean {
  const all = [P, Y],
    den = all.map((m) => m.flat().reduce((d, p) => lcm(d, parts(p)[1]), 1n));
  const integers = all.map((m, i) =>
    m.map((row) =>
      row.map((p) => {
        const [n, d] = parts(p);
        return n.mul(den[i] / d);
      }),
    ),
  );
  const height = (m: readonly (readonly LaurentPolynomial[])[]) =>
    m
      .flat()
      .reduce((h, p) => p.coefficients.reduce((h, c) => (c > h ? c : -c > h ? -c : h), h), 0n);
  const degree = Math.max(0, ...integers.flat(2).map((p) => p.degree)),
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
  for (let i = 0; i < p.length; i++)
    for (let j = 0; j <= i; j++)
      if (py[i].reduce((s, x, k) => s + x * p[j][k], 0n) !== m[i][j] * den[0] ** 2n * den[1])
        return false;
  return true;
}
/**
 * Solve M = X Y X^t, with X block lower triangular, diagonal q^dimBu,
 * and Y supported on equal-dimBu blocks. The caller supplies a polynomial
 * degree bound for both factors. Singular finite-field samples are skipped;
 * CRT and rational reconstruction continue until the exact identity certifies.
 * This is a shared kernel: no root-system or class-label dispatch occurs here.
 */
export function greenFactorization(
  matrix: readonly (readonly LaurentPolynomial[])[],
  dimBu: readonly number[],
  degreeBound: number,
): GreenFactorization {
  const n = matrix.length;
  if (!Number.isSafeInteger(degreeBound) || degreeBound < 0)
    throw new RangeError('Green interpolation requires a nonnegative degree bound');
  if (
    n !== dimBu.length ||
    matrix.some((row) => row.length !== n) ||
    dimBu.some((b) => !Number.isSafeInteger(b) || b < 0)
  )
    throw new RangeError('Invalid Green matrix or Springer dimensions');
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      if (!matrix[i][j].equals(matrix[j][i]))
        throw new RangeError('The Green pairing must be symmetric');
      if (matrix[i][j].valuation < 0)
        throw new RangeError('The normalized Green pairing must be polynomial');
    }
  if (dimBu.some((b) => b > degreeBound))
    throw new RangeError('Green degree bound must include every diagonal normalization');
  if (!n) return Object.freeze({ X: Object.freeze([]), Y: Object.freeze([]) });
  const order = dimBu.map((_, i) => i).sort((i, j) => dimBu[j] - dimBu[i] || i - j),
    b = order.map((i) => dimBu[i]),
    m = order.map((i) => order.map((j) => matrix[i][j]));
  const groups: number[][] = [];
  b.forEach((value, i) => {
    if (i === 0 || value !== b[i - 1]) groups.push([]);
    groups.at(-1)!.push(i);
  });
  const inputDegree = Math.max(0, ...matrix.flat().map((p) => p.degree));
  const heightBits = matrix
    .flat()
    .reduce(
      (bits, p) =>
        p.coefficients.reduce(
          (bits, c) => Math.max(bits, (c < 0n ? -c : c).toString(2).length),
          bits,
        ),
      1,
    );
  const precisionBits = 256 + 4 * n * (inputDegree + heightBits + Math.ceil(Math.log2(n + 1)));
  const sampleLimit =
    degreeBound + 1 + inputDegree * groups.reduce((sum, block) => sum + block.at(-1)! + 1, 0);
  let badPrimes = 0,
    modulus = 1n,
    combined: bigint[][] = [];
  let firstPrime = Math.max(65521, 2 * degreeBound + 7);
  if (firstPrime % 2 === 0) firstPrime++;
  for (let p = firstPrime; ; p += 2) {
    if (
      !Number.isSafeInteger(p) ||
      BigInt(p) * BigInt(p) + 2n * BigInt(p) > BigInt(Number.MAX_SAFE_INTEGER)
    )
      throw new RangeError('Interpolation exceeds exact machine-integer field arithmetic');
    if (!prime(p)) continue;
    const f = new PrimeField(p),
      coefficients = m.map((row) =>
        row.map((poly) =>
          Array.from({ length: Math.max(0, poly.degree + 1) }, (_, e) =>
            Number(((poly.coefficient(e) % BigInt(p)) + BigInt(p)) % BigInt(p)),
          ),
        ),
      );
    const evaluate = (q: number) =>
      coefficients.map((row) => row.map((c) => c.reduceRight((v, a) => f.add(f.mul(v, q), a), 0)));
    const nodes: number[] = [],
      values: number[][] = [];
    for (let i = 0; nodes.length < degreeBound + 1 && i < Math.min(p - 3, sampleLimit); i++) {
      const node = i % 2 === 0 ? 2 + Math.floor(i / 2) : p - 2 - Math.floor(i / 2);
      try {
        values.push(modularFactor(evaluate(node), b, groups, node, f));
        nodes.push(node);
      } catch (error) {
        if (!(error instanceof Error) || error.message !== 'singular node') throw error;
      }
    }
    if (nodes.length !== degreeBound + 1) {
      if (++badPrimes > 16)
        throw new RangeError('Singular Green pairing or unavailable interpolation nodes');
      continue;
    }
    const coefficientsMod = interpolate(nodes, values, f),
      inv = Number(inverse(modulus, BigInt(p)));
    combined = coefficientsMod.map((row, i) =>
      row.map((v, j) => {
        const previous = combined[i]?.[j] ?? 0n;
        const step = f.mul(f.sub(v, Number(previous % BigInt(p))), inv);
        return previous + modulus * BigInt(step);
      }),
    );
    modulus *= BigInt(p);
    for (const rational of [false, true]) {
      const recovered = combined.map((row) =>
        row.map((v) =>
          rational ? reconstruct(v, modulus) : new Rational(v > modulus / 2n ? v - modulus : v),
        ),
      );
      if (recovered.some((row) => row.some((v) => v === undefined))) continue;
      const polys = recovered.map((row) => polynomial(row as Rational[])),
        P = Array.from({ length: n }, (_, i) => polys.slice(i * n, (i + 1) * n)),
        Y = Array.from({ length: n }, (_, i) => polys.slice(n * n + i * n, n * n + (i + 1) * n));
      if (certify(m, P, Y)) {
        const restore = (a: ValuePolynomial[][]) => {
          const rows = Array.from({ length: n }, () => Array<ValuePolynomial>(n));
          for (let i = 0; i < n; i++)
            for (let j = 0; j < n; j++) rows[order[i]][order[j]] = a[i][j];
          return Object.freeze(rows.map((row) => Object.freeze(row)));
        };
        return Object.freeze({ X: restore(P), Y: restore(Y) });
      }
    }
    // A wrong degree assumption must fail explicitly instead of silently returning
    // a spurious interpolant. The budget grows with the input degree, size, and coefficient height.
    if (modulus > 2n ** BigInt(precisionBits))
      throw new RangeError(
        'Green interpolation did not certify; check degree and normalization assumptions',
      );
  }
}

/** Exact scalar extension used at the table boundary (Fourier and component characters). */
export function polynomialCombination(
  terms: readonly (readonly [ValuePolynomial, Rational | bigint | number])[],
): ValuePolynomial {
  let numerator = ZERO,
    denominator = 1n;
  for (const [poly, weight] of terms) {
    const [p, d] = parts(poly),
      w = Rational.of(weight),
      next = d * w.denominator,
      common = lcm(denominator, next);
    numerator = numerator.mul(common / denominator).add(p.mul(w.numerator * (common / next)));
    denominator = common;
  }
  const result = new RationalLaurentPolynomial(numerator, denominator);
  return result.denominator === 1n ? result.numerator : result;
}
export function transformGreenRows(
  X: readonly (readonly ValuePolynomial[])[],
  weights: readonly (readonly (Rational | bigint | number)[])[],
): readonly (readonly ValuePolynomial[])[] {
  return Object.freeze(
    weights.map((row) =>
      Object.freeze(
        (X[0] ?? []).map((_, c) => polynomialCombination(row.map((w, i) => [X[i][c], w] as const))),
      ),
    ),
  );
}
