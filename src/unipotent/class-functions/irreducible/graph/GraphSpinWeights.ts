import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import {
  bipartitions,
  type ClassicalSymbol,
  type Bipartition,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { signedCycleCentralizer } from '../../../classical/characters/SignedCharacters.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import { triangularCorrection } from '../elliptic/SpinGreenSeries.js';
import { markedRows } from '../orthogonal/OrthogonalPairedExpansion.js';
import { spinPartitionSize } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

const eighth = CyclotomicNumber.rootOfUnity(8);
export const rootTwo = eighth.add(eighth.conjugate());

/** A nonzero entry of the signed change of basis in (28.7). */
export interface GraphSpinWeight {
  /** Index d = 4l of the starting function, zero for the vacuum. */
  readonly seedIndex: number;
  /** Witt sign on the initial line, positive for the vacuum. */
  readonly seedSign: Sign;
  /** Signed two-block cycle type w. */
  readonly cycles: Bipartition;
  /** Centralizer order z_w in the signed permutation group. */
  readonly centralizer: bigint;
  /** Regular comparison b_w in the marked first orientation. */
  readonly regularSign: Sign;
  /** Exact entry ⟨U,A_w p⟩, including the unit orbit normalization. */
  readonly transition: CyclotomicNumber;
  /** Transition divided by z_w. */
  readonly coefficient: CyclotomicNumber;
}

/** The requested signed cycle coefficient, computed without the other types. */
export interface GraphSpinTransform {
  /** Nonzero terms of the even difference, including the positive-rank starting lines. */
  readonly weights: readonly GraphSpinWeight[];
  /** Return the term of this cycle type or undefined if its coefficient is zero. */
  weight(cycles: Bipartition): GraphSpinWeight | undefined;
}

/** Restrict (28.7) to one initial rank after testing the two fixed-space charges. */
export interface GraphSpinExpansion extends GraphSpinTransform {
  /** Nonzero terms of just the specified starting index d. */
  fromSeed(d: number): readonly GraphSpinWeight[];
}

// Work backwards from the one marked configuration. Position 2l+c
// records both the level and the colour. No downward step can cross
// the filled tail below zero. A primitive has a double tail followed
// by d singles. An odd primitive in the difference colour has
// coefficient (−1) to the number of lower singles, ignoring the tail.
function paths(rows: SymbolRows, cycles: Bipartition, d: number): bigint {
  const steps = orbits(cycles);
  const counts = new Map<string, bigint>();
  const initial = rows.flatMap((row, c) => row.map((x) => 2 * x + c)).sort((x, y) => x - y);
  const tail = initial.length - d;
  if (tail < 0) {
    return 0n;
  }
  function remove(beads: readonly number[], i: number): bigint {
    if (i === steps.length) {
      for (const [j, x] of beads.entries()) {
        if (j < tail) {
          if (x !== j) {
            return 0n;
          }
        } else if (Math.floor(x / 2) !== j - tail / 2) {
          return 0n;
        }
      }
      if (d % 4 === 3) {
        const lower = beads.slice(tail).filter((x) => x % 2 === 1).length;
        if (lower % 2 !== 0) {
          return -1n;
        }
      }
      return 1n;
    }
    const key = i + ':' + beads.join(',');
    const old = counts.get(key);
    if (old !== undefined) {
      return old;
    }
    const { degree, sign } = steps[i];
    let sum = 0n;
    for (const [j, start] of beads.entries()) {
      let end = start - 2 * degree;
      if (sign === -1) {
        end += 1 - 2 * (start % 2);
      }
      if (end < 0) {
        continue;
      }
      let k = j;
      while (k > 0 && beads[k - 1] > end) {
        k--;
      }
      if (k > 0 && beads[k - 1] === end) {
        continue;
      }
      const lower = [...beads.slice(0, k), end, ...beads.slice(k, j), ...beads.slice(j + 1)];
      sum += (-1n) ** BigInt(j - k) * remove(lower, i + 1);
    }
    counts.set(key, sum);
    return sum;
  }
  return remove(initial, 0);
}

/** Regular tensor correction sgn(π)∏g_{q^j}/g_q^j, including nonprime fields. */
export function regularComparison(minus: Sign, cycles: Bipartition, size: number): Sign {
  let sign = triangularCorrection(0, size, cycles);
  if (minus === -1) {
    for (const j of cycles.flat()) {
      if (Math.floor(j / 2) % 2 !== 0) {
        sign = -sign as Sign;
      }
    }
  }
  return sign;
}

/**
 * Matrix element of the unscaled exterior insertions from a unit
 * primitive in Section 30. Divide out the distinguished entries.
 * In odd total they are +1. In even total they are τ for positive
 * interchange, +1 for negative interchange, and −τ√2 out of rank zero.
 */
export function exteriorEntry(
  symbol: ClassicalSymbol,
  d: number,
  cycles: Bipartition,
  negativeInterchange: boolean,
): CyclotomicNumber {
  const { rows, degenerate } = markedRows(symbol.rows);
  const multiplicity = paths(rows, cycles, d);
  if (d % 2 !== 0) {
    return CyclotomicNumber.of(new Rational(multiplicity, 2n ** BigInt((d - 1) / 2)));
  }
  let sign = 1;
  if (!negativeInterchange && cycles[1].length % 2 !== 0) {
    sign = -1;
  }
  if (d === 0) {
    const value = CyclotomicNumber.of(multiplicity * BigInt(-sign));
    if (!degenerate) {
      return value.mul(rootTwo);
    }
    return value;
  }
  const value = CyclotomicNumber.of(
    new Rational(multiplicity * BigInt(sign), 2n ** BigInt(d / 2 - 1)),
  );
  if (degenerate) {
    return value.div(rootTwo);
  }
  return value;
}

/** Signed exterior matrix elements with the two Section 6 rows in their marked order. */
export function graphTransform(
  symbol: ClassicalSymbol,
  delta: Sign,
  minus: Sign,
  limit: number,
): GraphSpinExpansion {
  const { rank } = symbol;
  function weight(input: Bipartition): GraphSpinWeight | undefined {
    const size = spinPartitionSize(input[0]) + spinPartitionSize(input[1]);
    if (size > rank) {
      throw new RangeError('The signed cycles exceed the orthogonal factor rank');
    }
    const d = 2 * Math.sqrt(rank - size);
    const nu = (-1) ** input[1].length;
    const seedSign = (delta * nu) as Sign;
    if (d % 4 !== 0 || (d === 0 && seedSign !== 1)) {
      return;
    }
    const cycles: Bipartition = Object.freeze([
      Object.freeze([...input[0]]),
      Object.freeze([...input[1]]),
    ]);
    const entry = exteriorEntry(symbol, d, cycles, false);
    if (entry.isZero) {
      return;
    }
    const regularSign = regularComparison(minus, cycles, size);
    const transition = entry.mul(regularSign);
    const centralizer = signedCycleCentralizer(cycles);
    return Object.freeze({
      cycles,
      seedIndex: d,
      seedSign,
      regularSign,
      transition,
      centralizer,
      coefficient: transition.div(centralizer),
    });
  }
  const bySeed = new Map<number, readonly GraphSpinWeight[]>();
  function fromSeed(d: number): readonly GraphSpinWeight[] {
    const cached = bySeed.get(d);
    if (cached !== undefined) {
      return cached;
    }
    const terms: GraphSpinWeight[] = [];
    for (const cycles of bipartitions(rank - (d * d) / 4)) {
      const entry = weight(cycles);
      if (entry !== undefined) {
        if (terms.length >= limit) {
          throw new RangeError('Graph expansion exceeds maximumTerms');
        }
        terms.push(entry);
      }
    }
    const result = Object.freeze(terms);
    bySeed.set(d, result);
    return result;
  }
  let all: readonly GraphSpinWeight[] | undefined;
  return {
    weight,
    fromSeed,
    get weights(): readonly GraphSpinWeight[] {
      if (all !== undefined) {
        return all;
      }
      const terms: GraphSpinWeight[] = [];
      for (let d = 0; d * d <= 4 * rank; d += 4) {
        for (const entry of fromSeed(d)) {
          if (terms.length >= limit) {
            throw new RangeError('Graph expansion exceeds maximumTerms');
          }
          terms.push(entry);
        }
      }
      all = Object.freeze(terms);
      return all;
    },
  };
}
