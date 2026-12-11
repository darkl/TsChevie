import { ONE, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { expressionKey } from '../SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import type { TorusSignedCycle } from './SignedCycleMatching.js';
import type { SymplecticCycleMatch } from './SymplecticCycleData.js';

/** A torus cycle measured in the return field of one rational centralizer block. */
export interface SymplecticRelativeCycle {
  readonly length: number;
  readonly sign: 1 | -1;
}

/** Family-specific capacities, phases and Green operation for the common point matcher. */
export interface SymplecticMatchingBlock {
  readonly capacity: number;
  readonly phases: readonly SymbolicElement[];
  relativeCycle(torus: TorusSignedCycle): SymplecticRelativeCycle | undefined;
  greenValue(cycles: readonly SymplecticRelativeCycle[]): LaurentPolynomial;
}

/**
 * Allocate actual torus cycles to rational centralizer blocks without labeling
 * repeated eigenvalues. Each distinct point is emitted once; its coefficient
 * is the product of the blocks' Green values. The budget counts output points.
 */
export function symplecticBlockMatches(
  blocks: readonly SymplecticMatchingBlock[],
  target: readonly TorusSignedCycle[],
  maximumTerms: number,
): readonly SymplecticCycleMatch[] {
  const remaining = blocks.map((block) => block.capacity);
  const cycles = blocks.map((): SymplecticRelativeCycle[] => []);
  const point: SymbolicElement[] = [];
  const result = new Map<string, SymplecticCycleMatch>();
  const coefficients = new Map<string, LaurentPolynomial>();
  const visit = (position: number): void => {
    if (position === target.length) {
      if (remaining.some((value) => value !== 0)) {
        return;
      }
      const key = point.map((value) => expressionKey(value.expression)).join('|');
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
