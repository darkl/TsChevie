import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { blockDiagonal, freezeMatrix, type Matrix } from '../../algebra/Matrix.js';
import { gcd, lcm, safeNumber } from '../../algebra/Rational.js';
import type { ExactICCSeriesData, ICCSeriesData } from '../green/ICCTypes.js';
import type { CentralCharacterValue } from '../UnipotentFamily.js';

/** Cartesian indices with the last factor varying fastest; the empty product has one tuple. */
export function productIndices(lengths: readonly number[]): readonly (readonly number[])[] {
  let result: number[][] = [[]];

  for (const n of lengths) {
    result = result.flatMap((prefix) => Array.from({ length: n }, (_, i) => [...prefix, i]));
  }

  return Object.freeze(result.map((row) => Object.freeze(row)));
}

/** Encode a Cartesian tuple in factor order, checking exact safe-integer indexing. */
export function productIndex(indices: readonly number[], lengths: readonly number[]): number {
  const index = indices.reduce((n, value, i) => n * lengths[i] + value, 0);

  if (!Number.isSafeInteger(index)) {
    throw new RangeError('Direct-product index exceeds safe integer precision');
  }

  return index;
}

/** Kronecker product of exact polynomial matrices, retaining factor-relative row and column order. */
export function productMatrices(
  matrices: readonly (readonly (readonly CyclotomicHalfPolynomial[])[])[],
): readonly (readonly CyclotomicHalfPolynomial[])[] {
  const rows = productIndices(matrices.map((m) => m.length));
  const columns = productIndices(matrices.map((m) => m[0]?.length ?? 0));

  return Object.freeze(
    rows.map((r) =>
      Object.freeze(
        columns.map((c) =>
          matrices.reduce((p, m, i) => p.mul(m[r[i]][c[i]]), new CyclotomicHalfPolynomial([1])),
        ),
      ),
    ),
  );
}

/** Block-diagonal integral relative Cartan matrices, including rank-zero factors. */
export function productCartan(matrices: readonly Matrix[]): Matrix {
  return freezeMatrix(matrices.reduce((a, b) => blockDiagonal(a, b), [] as number[][]));
}

/** Multiply roots of unity in the same complex embedding and reduce to minimal order. */
export function productPhase(values: readonly CentralCharacterValue[]): CentralCharacterValue {
  let order = 1n;

  for (const value of values) {
    order = lcm(order, BigInt(value.order));
  }

  const exponent =
    values.reduce((n, value) => n + BigInt(value.exponent) * (order / BigInt(value.order)), 0n) %
    order;
  const d = gcd(order, exponent);

  return Object.freeze({ order: safeNumber(order / d), exponent: safeNumber(exponent / d) });
}

/** Preferred simple-root permutation on a direct sum of relative frames. */
export function productPermutation(
  factors: readonly {
    readonly relativeRank: number;
    readonly relativeFrobenius?: readonly number[];
  }[],
): readonly number[] | undefined {
  let offset = 0;
  const result: number[] = [];

  for (const f of factors) {
    result.push(
      ...Array.from({ length: f.relativeRank }, (_, i) => offset + (f.relativeFrobenius?.[i] ?? i)),
    );
    offset += f.relativeRank;
  }

  if (result.every((v, i) => v === i)) {
    return undefined;
  }

  return Object.freeze(result);
}

/** Tensor display label; distinct factor parameters remain separated even for singleton factors. */
export function productName(names: readonly string[]): string {
  return names.join('\\otimes ').trim();
}

/** Project cached tensor factors to rational Laurent coefficients for the rational ICC API. */
export function rationalProductICC(data: ExactICCSeriesData): ICCSeriesData {
  const project = (m: ExactICCSeriesData['scalar']): ICCSeriesData['scalar'] =>
    Object.freeze(m.map((r) => Object.freeze(r.map((p) => p.toRationalPolynomial()))));
  return Object.freeze({
    ...data,
    scalar: project(data.scalar),
    L: project(data.L),
    omega: project(data.omega),
  });
}
