// Cyclic Springer conventions follow MIT Chevie.jl tbl/weyla.jl and weyl2a.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Matrix } from '../algebra/Matrix.js';
import { gcd } from '../algebra/Rational.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { integerPartitions } from './SymmetricCharacters.js';

/** One primitive central character and its reduced symmetric-group parameters. */
export interface CyclicTypeASeries {
  readonly order: number;
  readonly exponent: number;
  readonly degree: number;
  readonly partitions: Matrix;
}

/** Reduced geometric center: remove the defining-prime part of torsion(X/Q). */
export function cyclicTypeACenter(group: RootDatum, characteristic: number): bigint {
  let center = group.rootLattice.quotient.torsion.reduce((a, b) => a * b, 1n);

  if (characteristic > 1) {
    const p = BigInt(characteristic);

    while (center % p === 0n) {
      center /= p;
    }
  }

  return center;
}

// Prime-power divisor order is observable in CHEVIE series indices. For 12
// it is 1,2,4,3,6,12: each new prime-power block multiplies the preceding list.
function seriesDivisors(center: number): readonly number[] {
  const result = [1];
  let remaining = center;

  for (let p = 2; p * p <= remaining; p++) {
    if (remaining % p !== 0) {
      continue;
    }

    const previous = [...result];
    let power = 1;

    while (remaining % p === 0) {
      remaining /= p;
      power *= p;
      result.push(...previous.map((value) => value * power));
    }
  }

  if (remaining > 1) {
    result.push(...result.map((value) => value * remaining));
  }

  return result;
}

const cache = new Map<string, readonly CyclicTypeASeries[]>();

/**
 * Enumerate prime-power divisors d of the cyclic center, then primitive exponents
 * k in increasing order. The relative characters are partitions of degree/d.
 * ICC selects the geometric or F-stable center; Green values use the F-fixed quotient.
 * Both consumers therefore share the same relative type-A factorization.
 */
export function cyclicTypeASeries(degree: number, center: number): readonly CyclicTypeASeries[] {
  if (
    !Number.isSafeInteger(degree) ||
    degree < 1 ||
    !Number.isSafeInteger(center) ||
    center < 1 ||
    degree % center !== 0
  ) {
    throw new RangeError('A cyclic type-A center must be a positive divisor of the degree');
  }

  const key = `${degree}:${center}`;
  const cached = cache.get(key);

  if (cached !== undefined) {
    return cached;
  }

  const series: CyclicTypeASeries[] = [];

  for (const d of seriesDivisors(center)) {
    for (let k = 0; k < d; k++) {
      if (gcd(BigInt(k), BigInt(d)) !== 1n) {
        continue;
      }

      series.push(
        Object.freeze({
          order: d,
          exponent: k,
          degree: degree / d,
          partitions: integerPartitions(degree / d),
        }),
      );
    }
  }

  const result = Object.freeze(series);
  cache.set(key, result);

  return result;
}

/** CHEVIE's minimal-order phase label, including 1 and -1. */
export function cyclicPhaseName(order: number, exponent: number): string {
  const d = Number(gcd(BigInt(order), BigInt(exponent)));
  const n = order / d;
  const k = exponent / d;

  if (n === 1) {
    return '1';
  }

  if (n === 2) {
    return '-1';
  }

  if (k === 1) {
    return `E${n}`;
  }

  return `E${n}^${k}`;
}
