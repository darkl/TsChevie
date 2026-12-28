// Cartesian convention of MIT Chevie.jl Util.jl, cart2lin and lin2cart.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { integer, safeNumber } from '../../../algebra/Rational.js';
type ExactIndex = number | bigint | readonly (number | bigint)[];

function invalid(): never {
  throw new RangeError(
    'Hecke table indices must be in range, with one exact integer per factor for tuple indices',
  );
}

/** Normalize either exact flat positions or factor tuples without rounding. */
export function tableIndex(
  index: ExactIndex,
  sizes: readonly (number | bigint)[],
  count: bigint,
): bigint {
  if (typeof index === 'bigint') {
    if (index < 0n || index >= count) {
      return invalid();
    }
    return index;
  }
  if (typeof index === 'number') {
    if (!Number.isSafeInteger(index) || index < 0 || BigInt(index) >= count) {
      return invalid();
    }
    return BigInt(index);
  }
  if (!Array.isArray(index) || index.length !== sizes.length) {
    return invalid();
  }
  let flat = 0n;
  for (const [k, size] of sizes.entries()) {
    const component: number | bigint = index[k];
    if (
      (typeof component !== 'bigint' && !Number.isSafeInteger(component)) ||
      component < 0 ||
      component >= size
    ) {
      return invalid();
    }
    flat = flat * BigInt(size) + BigInt(component);
  }
  return flat;
}

/** Decode an already checked position in Kronecker order, last component fastest. */
export function exactFactorIndices(
  index: bigint,
  sizes: readonly (number | bigint)[],
): readonly bigint[] {
  const tuple = Array<bigint>(sizes.length);
  for (let i = sizes.length - 1; i >= 0; i--) {
    const radix = BigInt(sizes[i]);
    tuple[i] = index % radix;
    index /= radix;
  }
  return Object.freeze(tuple);
}

/** Numeric factor labels for the existing generic table providers. */
export function factorIndices(
  index: bigint,
  sizes: readonly (number | bigint)[],
): readonly number[] {
  return Object.freeze(exactFactorIndices(index, sizes).map(safeNumber));
}

/** Validate an explicit nonnegative exact bound without rounding. */
export function resourceBound(value: number | bigint | undefined, fallback: bigint): bigint {
  let result = fallback;
  if (value !== undefined) {
    result = integer(value);
  }
  if (result < 0n) {
    throw new RangeError('Resource bounds must be nonnegative integers');
  }
  return result;
}

/** Check the actual length bound for a single dense JavaScript array. */
export function arrayLength(count: bigint): number {
  if (count > 0xffff_ffffn) {
    throw new RangeError(
      'This character axis exceeds the JavaScript array length limit. Use individual entries or sparse actions',
    );
  }
  return Number(count);
}

/** Cache sparse entries, reusing them when the entire vector is requested. */
export class ProductVector<T> {
  readonly #count: bigint;
  readonly #compute: (index: bigint) => T;
  readonly #sparse = new Map<bigint, T>();
  #dense: readonly T[] | undefined;

  constructor(count: bigint, compute: (index: bigint) => T) {
    this.#count = count;
    this.#compute = compute;
  }

  /** Resolve one checked position, including indices above the array limit. */
  at(index: bigint): T {
    if (this.#dense !== undefined) {
      return this.#dense[Number(index)];
    }
    const previous = this.#sparse.get(index);
    if (previous !== undefined) {
      return previous;
    }
    const value = this.#compute(index);
    this.#sparse.set(index, value);
    return value;
  }

  /** Materialize only at an explicit array request. Do not retain two copies. */
  all(): readonly T[] {
    if (this.#dense === undefined) {
      this.#dense = Object.freeze(
        Array.from({ length: arrayLength(this.#count) }, (_, i) => {
          const key = BigInt(i);
          return this.#sparse.get(key) ?? this.#compute(key);
        }),
      );
      this.#sparse.clear();
    }
    return this.#dense;
  }
}
