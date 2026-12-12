import { ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { symbolicPointKey } from '../SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import type { TorusSignedCycle } from './SignedCycleMatching.js';
import type { SignedCycleMatch } from './SignedCycleData.js';

/** A torus cycle measured in the return field of one rational centralizer block. */
export interface RelativeSignedCycle {
  readonly length: number;
  readonly sign: 1 | -1;
}

/** Family-specific capacities, phases and Green operation for the common point matcher. */
export interface SignedMatchingBlock {
  readonly capacity: number;
  readonly phases: readonly SymbolicElement[];
  relativeCycle(torus: TorusSignedCycle): RelativeSignedCycle | undefined;
  /** The product of cycle signs must match the rational form of an even orthogonal block. */
  readonly requiredSign?: 1 | -1;
  greenValue(cycles: readonly RelativeSignedCycle[]): LaurentPolynomial;
}

/**
 * Allocate actual torus cycles to rational centralizer blocks without labeling
 * repeated eigenvalues. Each distinct point is emitted once; its coefficient
 * is the product of the blocks' Green values. The budget counts output points.
 */
export function signedBlockMatches(
  blocks: readonly SignedMatchingBlock[],
  target: readonly TorusSignedCycle[],
  maximumTerms: number,
): readonly SignedCycleMatch[] {
  const remaining = blocks.map((block) => block.capacity);
  const cycles = blocks.map((): RelativeSignedCycle[] => []);
  const point: SymbolicElement[] = [];
  const result = new Map<string, SignedCycleMatch>();
  const coefficients = new Map<string, LaurentPolynomial>();
  const visit = (position: number): void => {
    if (position === target.length) {
      if (remaining.some((value) => value !== 0)) {
        return;
      }
      // Witt type is a condition on the whole subtorus. Check it before
      // emitting a point or touching any of the block's Green factors.
      for (const [i, block] of blocks.entries()) {
        if (
          block.requiredSign !== undefined &&
          cycles[i].reduce((sign, cycle) => sign * cycle.sign, 1) !== block.requiredSign
        ) {
          return;
        }
      }
      const key = symbolicPointKey(point);
      if (result.has(key)) {
        return;
      }
      if (result.size >= maximumTerms) {
        throw new RangeError('The semisimple signed-cycle matches exceed maximumTerms');
      }
      const cycleKey = JSON.stringify(
        cycles.map((parts) => parts.map((part) => `${part.length}:${part.sign}`).sort()),
      );
      let coefficient = coefficients.get(cycleKey);
      if (coefficient === undefined) {
        coefficient = ONE;
        for (const [index, block] of blocks.entries()) {
          coefficient = coefficient.mul(block.greenValue(cycles[index]));
        }
        coefficients.set(cycleKey, coefficient);
      }
      result.set(key, Object.freeze({ point: Object.freeze([...point]), coefficient }));
      return;
    }

    for (const [index, block] of blocks.entries()) {
      const relative = block.relativeCycle(target[position]);
      if (relative === undefined || relative.length > remaining[index]) {
        continue;
      }
      remaining[index] -= relative.length;
      cycles[index].push(relative);
      for (const value of block.phases) {
        point[position] = value;
        visit(position + 1);
      }
      cycles[index].pop();
      remaining[index] += relative.length;
    }
  };
  visit(0);
  return Object.freeze([...result.values()]);
}
