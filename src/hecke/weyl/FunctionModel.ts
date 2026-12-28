import { Rational, integer } from '../../algebra/Rational.js';
import type { WeylFactor } from './Factor.js';
import type { WeylCharacterTable, WeylClassFunctionOptions, WeylTableIndex } from './Types.js';

/** Private arithmetic context shared by functions from exactly one ordered table. */
export interface FunctionContext {
  readonly table: WeylCharacterTable;
  readonly factors: readonly WeylFactor[];
  index(index: WeylTableIndex): bigint;
  tuple(index: bigint): readonly bigint[];
}
export interface LocalFunction {
  readonly character?: bigint;
  value(column: bigint): Rational;
}
export interface TensorTerm {
  readonly coefficient: Rational;
  readonly factors: readonly LocalFunction[];
}

/** Resource checks apply only to enumeration, not known irreducible pairings. */
export function bound(value: number | bigint | undefined, fallback: bigint): bigint {
  let result = fallback;
  if (value !== undefined) {
    result = integer(value);
  }
  if (result < 0n) {
    throw new RangeError('Class-function resource bounds must be nonnegative integers');
  }
  return result;
}
export function checkClasses(size: bigint, options: WeylClassFunctionOptions): void {
  if (size > bound(options.maxClasses, 1_000_000n)) {
    throw new RangeError(
      'Class-function sum exceeds maxClasses; select a coefficient or raise the explicit bound',
    );
  }
}
export function checkSupport(size: bigint, options: WeylClassFunctionOptions): void {
  if (size > bound(options.maxConstituents, 100_000n)) {
    throw new RangeError(
      'Decomposition support exceeds maxConstituents; select a coefficient or raise the explicit bound',
    );
  }
}

/** Sum the ordinary centralizer-weighted rational pairing on one checked axis.
 * Callers retain their own factorization shortcuts and enumeration bounds. */
export function ordinaryPairing(
  size: bigint,
  a: (column: bigint) => Rational,
  b: (column: bigint) => Rational,
  centralizer: (column: bigint) => bigint,
): Rational {
  let result = new Rational(0);
  for (let j = 0n; j < size; j++) {
    result = result.add(a(j).mul(b(j)).div(centralizer(j)));
  }
  return result;
}

/** Ordinary characters supply an exact orthonormal shortcut on any indexed axis. */
export function localCharacter(factor: WeylFactor, index: bigint): LocalFunction {
  return { character: index, value: (column) => new Rational(factor.value(index, column)) };
}

/** Retain factorization and remove the trivial character before summing classes. */
export function localTensor(factor: WeylFactor, a: LocalFunction, b: LocalFunction): LocalFunction {
  if (a.character === factor.trivial) {
    return b;
  }
  if (b.character === factor.trivial) {
    return a;
  }
  const cache = new Map<bigint, Rational>();
  return {
    value(column: bigint) {
      let result = cache.get(column);
      if (result === undefined) {
        result = a.value(column).mul(b.value(column));
        cache.set(column, result);
      }
      return result;
    },
  };
}

/** All ordinary Weyl characters are integer-valued, so conjugation is trivial. */
export function localScalar(
  factor: WeylFactor,
  a: LocalFunction,
  b: LocalFunction,
  options: WeylClassFunctionOptions,
): Rational {
  if (a.character !== undefined && b.character !== undefined) {
    return new Rational(Number(a.character === b.character));
  }
  checkClasses(factor.size, options);
  return ordinaryPairing(
    factor.size,
    (j) => a.value(j),
    (j) => b.value(j),
    (j) => factor.column(j).centralizer,
  );
}

/** One connected Fourier expansion; no element enumeration or dense matrix. */
function localCoefficients(
  factor: WeylFactor,
  f: LocalFunction,
  options: WeylClassFunctionOptions,
): readonly (readonly [bigint, Rational])[] {
  if (f.character !== undefined) {
    return [[f.character, new Rational(1)]];
  }
  checkClasses(factor.size, options);
  const result: (readonly [bigint, Rational])[] = [];
  for (let i = 0n; i < factor.size; i++) {
    const coefficient = localScalar(factor, f, localCharacter(factor, i), options);
    if (!coefficient.equals(0)) {
      result.push([i, coefficient]);
      checkSupport(BigInt(result.length), options);
    }
  }
  return result;
}

/** Combine connected Fourier expansions, accumulating only nonzero support. */
export function tensorCoefficients(
  context: FunctionContext,
  terms: readonly TensorTerm[],
  options: WeylClassFunctionOptions,
): ReadonlyMap<bigint, Rational> {
  const coefficients = new Map<bigint, Rational>();
  for (const term of terms) {
    if (term.coefficient.equals(0)) {
      continue;
    }
    const axes = context.factors.map((factor, k) =>
      localCoefficients(factor, term.factors[k], options),
    );
    checkSupport(
      axes.reduce((n, axis) => n * BigInt(axis.length), 1n),
      options,
    );
    function visit(k: number, index: bigint, coefficient: Rational): void {
      if (k < axes.length) {
        for (const [i, c] of axes[k]) {
          visit(k + 1, index * context.factors[k].size + i, coefficient.mul(c));
        }
      } else {
        const sum = (coefficients.get(index) ?? new Rational(0)).add(coefficient);
        if (sum.equals(0)) {
          coefficients.delete(index);
        } else {
          coefficients.set(index, sum);
          checkSupport(BigInt(coefficients.size), options);
        }
      }
    }
    visit(0, 0n, term.coefficient);
  }
  return coefficients;
}
