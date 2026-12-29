import { Rational, integer, safeNumber } from './Rational.js';

/**
 * An immutable array of rows. Public integral matrix entries must be safe integers.
 */
export type Matrix = readonly (readonly number[])[];
/** Integral input rows; bigint entries are reduced exactly before safe numeric output. */
export type IntegralMatrix = readonly (readonly (number | bigint)[])[];
export type BigMatrix = bigint[][];
/**
 * An immutable row matrix with exact Rational entries, used for weights and basis changes.
 */
export type RationalMatrix = readonly (readonly Rational[])[];

export function identity(n: number): number[][] {
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new RangeError('Expected a nonnegative integer dimension');
  }

  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i === j)));
}

export function validateMatrix(m: IntegralMatrix, columns: number = m[0]?.length ?? 0): void {
  if (!m.every((row) => row.length === columns)) {
    throw new RangeError('Matrix rows must have equal length');
  }

  for (const row of m) {
    for (const x of row) {
      integer(x);
    }
  }
}

export function freezeMatrix(m: Matrix): Matrix {
  return Object.freeze(m.map((row) => Object.freeze(row.map((x) => (x === 0 ? 0 : x)))));
}

export function transpose<T>(
  m: readonly (readonly T[])[],
  columns: number = m[0]?.length ?? 0,
): T[][] {
  return Array.from({ length: columns }, (_, j) => m.map((row) => row[j]));
}

export function toBig(m: IntegralMatrix): BigMatrix {
  return m.map((row) => row.map(integer));
}

export function toNumbers(m: readonly (readonly bigint[])[]): number[][] {
  return m.map((row) => row.map(safeNumber));
}

export function bigIdentity(n: number): BigMatrix {
  return toBig(identity(n));
}

export function bigMultiply(
  a: readonly (readonly bigint[])[],
  b: readonly (readonly bigint[])[],
): BigMatrix {
  const k = b.length,
    n = b[0]?.length ?? 0;

  if (!a.every((row) => row.length === k)) {
    throw new RangeError('Incompatible matrix dimensions');
  }

  return a.map((row) =>
    Array.from({ length: n }, (_, j) => row.reduce((s, x, i) => s + x * b[i][j], 0n)),
  );
}

export function multiply(a: Matrix, b: Matrix): number[][] {
  return toNumbers(bigMultiply(toBig(a), toBig(b)));
}

export function rowTimes(row: readonly number[], m: Matrix): number[] {
  return multiply([row], m)[0];
}

export function rationalMultiply(a: RationalMatrix, b: RationalMatrix): Rational[][] {
  if (!a.every((row) => row.length === b.length)) {
    throw new RangeError('Incompatible matrix dimensions');
  }

  return a.map((row) =>
    Array.from({ length: b[0]?.length ?? 0 }, (_, j) =>
      row.reduce((s, x, i) => s.add(x.mul(b[i][j])), new Rational(0)),
    ),
  );
}

export function fractions(m: Matrix): Rational[][] {
  return m.map((row) => row.map((x) => new Rational(x)));
}

export function inverse(m: RationalMatrix): Rational[][] {
  const n = m.length;

  if (!m.every((row) => row.length === n)) {
    throw new RangeError('Expected a square matrix');
  }

  const a = m.map((row, i) => [...row, ...identity(n)[i].map((x) => new Rational(x))]);

  for (let j = 0; j < n; j++) {
    const k = a.findIndex((row, i) => i >= j && row[j].numerator !== 0n);

    if (k < 0) {
      throw new RangeError('Matrix is singular');
    }

    [a[j], a[k]] = [a[k], a[j]];
    const pivot = a[j][j];
    a[j] = a[j].map((x) => x.div(pivot));

    for (let i = 0; i < n; i++) {
      if (i !== j) {
        const factor = a[i][j];
        a[i] = a[i].map((x, k) => x.sub(factor.mul(a[j][k])));
      }
    }
  }

  return a.map((row) => row.slice(n));
}

export function bigInverse(m: readonly (readonly bigint[])[]): BigMatrix {
  return inverse(m.map((row) => row.map((x) => new Rational(x)))).map((row) =>
    row.map((x) => x.toBigInt()),
  );
}

export function integerInverse(m: Matrix): number[][] {
  return toNumbers(bigInverse(toBig(m)));
}

export function blockDiagonal(
  a: Matrix,
  b: Matrix,
  aRank: number = a[0]?.length ?? 0,
  bRank: number = b[0]?.length ?? 0,
): number[][] {
  return [
    ...a.map((row) => [...row, ...Array<number>(bRank).fill(0)]),
    ...b.map((row) => [...Array<number>(aRank).fill(0), ...row]),
  ];
}

export function matrixPower(m: Matrix, exponent: number | bigint): number[][] {
  if (typeof exponent !== 'bigint' && !Number.isSafeInteger(exponent)) {
    throw new RangeError('Expected an integer power');
  }

  let base: number[][];

  const k = integer(exponent);
  if (k < 0n) {
    base = integerInverse(m);
  } else {
    base = m.map((row) => [...row]);
  }

  let n = k;
  if (n < 0n) {
    n = -n;
  }
  let result = identity(m.length);

  while (n > 0n) {
    if (n % 2n === 1n) {
      result = multiply(result, base);
    }

    n /= 2n;

    if (n !== 0n) {
      base = multiply(base, base);
    }
  }

  return result;
}

export function equalMatrices(a: Matrix, b: Matrix): boolean {
  return (
    a.length === b.length &&
    a.every((row, i) => row.length === b[i].length && row.every((x, j) => x === b[i][j]))
  );
}

/** Order of a validated square integral Frobenius without a construction
 * certificate. The same search bound applies to standalone torus actions. */
export function standaloneFrobeniusOrder(action: Matrix): bigint {
  const unit = identity(action.length);
  let power = unit;
  for (let order = 1; order <= 1024; order++) {
    power = multiply(power, action);
    if (equalMatrices(power, unit)) {
      return BigInt(order);
    }
  }
  throw new RangeError('Frobenius must have finite order at most 1024 or a verified origin');
}
