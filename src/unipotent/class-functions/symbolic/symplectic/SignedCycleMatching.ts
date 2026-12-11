import type { Matrix } from '../../../../algebra/Matrix.js';
import type { SymplecticRegularCycle } from '../ConstrainedExpressionTypes.js';
import { elementPower, elementProduct, expressionKey } from '../SymbolicElementArithmetic.js';
import { symbolicFrobenius } from '../SymbolicElements.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';

/** One ordered cycle of defining-weight positions with its signed return action. */
export interface TorusSignedCycle {
  readonly indices: readonly number[];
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
      throw new RangeError('A regular symplectic torus requires a signed permutation');
    }
    const target = nonzero[0];
    let sign: 1 | -1 = 1;
    let central = 0;
    if (row[target] === -1) {
      sign = -1;
      central = 1;
    }
    if (similitude && row[rank] !== central) {
      throw new RangeError('A negative torus edge must send x to mu/x');
    }
    return { target, sign };
  });
  if (
    new Set(image.map((entry) => entry.target)).size !== rank ||
    (similitude && action[rank].some((value, i) => value !== Number(i === rank)))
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
      if (image[current].sign === -1) {
        if (sign === 1) {
          sign = -1;
        } else {
          sign = 1;
        }
      }
      current = image[current].target;
    } while (current !== first);
    result.push(Object.freeze({ indices: Object.freeze(indices), length: indices.length, sign }));
  }
  return Object.freeze(result);
}

/** Frobenius phases and reciprocal orientations of one primitive non-self-dual orbit. */
export function reciprocalCyclePhases(
  cycle: SymplecticRegularCycle,
  mu: SymbolicElement,
): readonly SymbolicElement[] {
  const values: SymbolicElement[] = [];
  for (let power = 0; power < cycle.length; power++) {
    const value = symbolicFrobenius(cycle.element, power);
    values.push(value, elementProduct([mu, elementPower(value, -1)]));
  }
  return Object.freeze(values);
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
 * in the cycle chart. A regular centralizer is a torus, hence no multiplicity
 * or nonconstant Green factor is needed. The search enumerates compatible cycle
 * assignments and their phases directly.
 * @throws RangeError when distinct matches exceed maximumTerms.
 */
export function regularSignedCycleMatches(
  cycles: readonly SymplecticRegularCycle[],
  torus: readonly TorusSignedCycle[],
  mu: SymbolicElement,
  maximumTerms: number,
): readonly (readonly SymbolicElement[])[] {
  if (signature(cycles) !== signature(torus)) {
    return Object.freeze([]);
  }
  const variants = cycles.map((cycle) => reciprocalCyclePhases(cycle, mu));
  const result: (readonly SymbolicElement[])[] = [];
  const seen = new Set<string>();
  const used = new Set<number>();
  const point: SymbolicElement[] = [];
  const visit = (position: number): void => {
    if (position === torus.length) {
      const key = point.map((value) => expressionKey(value.expression)).join('|');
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
      for (const value of variants[index]) {
        point[position] = value;
        visit(position + 1);
      }
      used.delete(index);
    }
  };
  visit(0);
  return Object.freeze(result);
}
