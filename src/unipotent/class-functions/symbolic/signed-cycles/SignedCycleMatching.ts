import { multiply, type Matrix } from '../../../../algebra/Matrix.js';
import type { SignedEigenvalueCycle } from '../ConstrainedExpressionTypes.js';
import { elementPower, elementProduct, symbolicPointKey } from '../SymbolicElementArithmetic.js';
import { symbolicFrobenius } from '../SymbolicElements.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';

/** One ordered cycle of defining-weight positions with its signed return action. */
export interface TorusSignedCycle {
  readonly indices: readonly number[];
  /** Reciprocal parity of the ordered torus coordinates relative to a forward Frobenius list. */
  readonly oddFrame: boolean;
  readonly length: number;
  readonly sign: 1 | -1;
}

/**
 * Certify the actual torus action as a signed permutation fixing mu. A negative
 * edge sends x to mu/x; two negative edges cancel, so each cycle's return is
 * determined by the product of its signs. Positions retain the caller's frame.
 * @throws RangeError for an action outside this signed-permutation model.
 */
export function torusSignedCycles(
  action: Matrix,
  rank: number,
  similitude: boolean,
): readonly TorusSignedCycle[] {
  let size = rank;
  if (similitude) {
    size++;
  }
  if (action.length !== size || action.some((row) => row.length !== size)) {
    throw new RangeError('A torus action must retain the full defining-weight frame');
  }
  const image = action.slice(0, rank).map((row) => {
    const nonzero = row.slice(0, rank).flatMap((value, index) => {
      if (value === 0) {
        return [];
      }
      return [index];
    });
    if (nonzero.length !== 1 || Math.abs(row[nonzero[0]]) !== 1) {
      throw new RangeError('The torus requires a signed permutation');
    }
    const target = nonzero[0];
    const sign = row[target];
    if (similitude && row[rank] !== Number(sign === -1)) {
      throw new RangeError('A negative torus edge must send x to mu/x');
    }
    return sign * (target + 1);
  });
  if (similitude && action[rank].some((value, i) => value !== Number(i === rank))) {
    throw new RangeError('A torus action must permute the eigenvalue positions and fix mu');
  }
  return torusImageCycles(image);
}

/**
 * The n weights in SL and SU sum to zero, so match wF on the rows
 * themselves. The prescribed sign (+ for SL, − for U and SU) resolves
 * opposite weights in dimension two and the zero weight in dimension one.
 */
export function typeATorusCycles(
  weights: Matrix,
  action: Matrix,
  step: 1 | -1,
): readonly TorusSignedCycle[] {
  const targets = new Map(weights.map((row, i) => [row.map((x) => step * x).join(','), i]));
  const image = multiply(weights, action).map((row) => {
    const target = targets.get(row.join(','));
    if (target === undefined) {
      throw new RangeError(
        'Expected the prescribed signed permutation of the natural type-A weights',
      );
    }
    return step * (target + 1);
  });
  return torusImageCycles(image);
}

/** Ordered cycles of a signed permutation written as one-based images.
 * Negative edges invert all subsequent weights in the Frobenius frame. */
export function torusImageCycles(image: readonly number[]): readonly TorusSignedCycle[] {
  const rank = image.length;
  const targets = new Set(image.map(Math.abs));
  if (
    targets.size !== rank ||
    image.some((x) => !Number.isInteger(x) || x === 0 || Math.abs(x) > rank)
  ) {
    throw new RangeError('A torus action must permute the eigenvalue positions and fix mu');
  }
  const seen = new Set<number>();
  const result: TorusSignedCycle[] = [];
  for (let first = 0; first < rank; first++) {
    if (seen.has(first)) {
      continue;
    }
    const indices: number[] = [];
    let current = first;
    let sign: 1 | -1 = 1;
    do {
      indices.push(current);
      seen.add(current);
      if (image[current] < 0) {
        if (sign === 1) {
          sign = -1;
        } else {
          sign = 1;
        }
      }
      current = Math.abs(image[current]) - 1;
    } while (current !== first);
    // qF(t)=t. Walk backwards from the first weight to read t, t^q,
    // t^(q²), ... . A negative edge inverts all subsequent coordinates,
    // so accumulate its effect on the whole half-spectrum.
    let inverted = false;
    let oddFrame = false;
    for (let j = indices.length - 1; j > 0; j--) {
      if (image[indices[j]] < 0) {
        inverted = !inverted;
      }
      if (inverted) {
        oddFrame = !oddFrame;
      }
    }
    result.push(
      Object.freeze({ indices: Object.freeze(indices), length: indices.length, sign, oddFrame }),
    );
  }
  return Object.freeze(result);
}

/** Frobenius phases and reciprocal orientations of one signed eigenvalue orbit. */
export function reciprocalCyclePhases(
  cycle: SignedEigenvalueCycle,
  mu: SymbolicElement,
): readonly SymbolicElement[] {
  const values: SymbolicElement[] = [];
  for (let power = 0; power < cycle.length; power++) {
    const value = symbolicFrobenius(cycle.element, power);
    values.push(value, elementProduct([mu, elementPower(value, -1)]));
  }
  return Object.freeze(values);
}

/**
 * Variant 2i+b starts at F^i(x), inverted when b=1. A torus cycle
 * covering k copies of a negative orbit inverts every second copy,
 * then i further entries when k is odd. An inverted seed toggles all
 * d*k positions. Only the parity of these counts enters W(D).
 */
export function reciprocalPhaseIsOdd(
  cycle: Pick<SignedEigenvalueCycle, 'length' | 'sign'>,
  variant: number,
  copies: number,
): boolean {
  const oddLength = cycle.length % 2 !== 0;
  const oddCopies = copies % 2 !== 0;
  let odd = oddLength && oddCopies && variant % 2 !== 0;
  if (cycle.sign === -1) {
    if (oddLength && Math.floor(copies / 2) % 2 !== 0) {
      odd = !odd;
    }
    if (oddCopies && Math.floor(variant / 2) % 2 !== 0) {
      odd = !odd;
    }
  }
  return odd;
}

function signature(cycles: readonly { readonly length: number; readonly sign: 1 | -1 }[]): string {
  return cycles
    .map((cycle) => `${cycle.sign}:${cycle.length}`)
    .sort()
    .join('|');
}

/**
 * Match equal signed cycles directly. Each length-d cycle permits 2d choices
 * of Frobenius phase and reciprocal orientation; cycles of the same type may
 * be assigned in any order. Every returned tuple is one distinct torus point
 * in the cycle chart. For the optional −1 plane in odd SO both orientations
 * give one value. The caller accounts for its two component transports.
 * In even SO with neither ±1 eigenvalue the optional parity selects one
 * of the two SO orbits. A self-dual coordinate absorbs any parity change.
 * @throws RangeError when distinct matches exceed maximumTerms.
 */
export function regularSignedCycleMatches(
  cycles: readonly SignedEigenvalueCycle[],
  torus: readonly TorusSignedCycle[],
  mu: SymbolicElement,
  maximumTerms: number,
  requiredParity?: 'even' | 'odd',
): readonly (readonly SymbolicElement[])[] {
  if (signature(cycles) !== signature(torus)) {
    return Object.freeze([]);
  }
  const oriented = requiredParity !== undefined;
  const wantOdd = requiredParity === 'odd';
  const frameOdd = torus.reduce((odd, cycle) => odd !== cycle.oddFrame, false);

  // If all cycles are positive and even, the other D torus class misses
  // every point. Reject it before traversing factorially many assignments.
  if (oriented && frameOdd !== wantOdd && torus.every((t) => t.sign === 1 && t.length % 2 === 0)) {
    return Object.freeze([]);
  }

  const variants = cycles.map((cycle) => reciprocalCyclePhases(cycle, mu));
  const result: (readonly SymbolicElement[])[] = [];
  const seen = new Set<string>();
  const used = new Set<number>();
  const point: SymbolicElement[] = [];
  const visit = (position: number, odd: boolean): void => {
    if (position === torus.length) {
      if (oriented && odd !== wantOdd) {
        return;
      }
      const key = symbolicPointKey(point);
      if (!seen.has(key)) {
        if (result.length >= maximumTerms) {
          throw new RangeError('The signed-cycle matches exceed maximumTerms');
        }
        seen.add(key);
        result.push(Object.freeze([...point]));
      }
      return;
    }
    const target = torus[position];
    for (const [index, cycle] of cycles.entries()) {
      if (used.has(index) || cycle.length !== target.length || cycle.sign !== target.sign) {
        continue;
      }
      used.add(index);
      for (const [variant, value] of variants[index].entries()) {
        const next = odd !== reciprocalPhaseIsOdd(cycle, variant, 1);
        point[position] = value;
        visit(position + 1, next);
      }
      used.delete(index);
    }
  };
  visit(0, frameOdd);
  return Object.freeze(result);
}
