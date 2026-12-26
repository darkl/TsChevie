import { ONE, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { symbolicPointKey } from '../SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import type { SignedEigenvalueCycle } from '../ConstrainedExpressionTypes.js';
import { reciprocalPhaseIsOdd, type TorusSignedCycle } from './SignedCycleMatching.js';
import type { SignedCycleMatch } from './SignedCycleData.js';

/** A torus cycle measured in the return field of one rational centralizer block. */
export interface RelativeSignedCycle {
  readonly length: number;
  readonly sign: 1 | -1;
}

/** The two component transports of an even orthogonal space before imposing determinant one. */
export interface OrientedGreenValues {
  readonly direct: LaurentPolynomial;
  readonly reversed: LaurentPolynomial;
}

/** Family-specific capacities, phases and Green operation for the common point matcher. */
export interface SignedMatchingBlock {
  /** GL/U trace orbit whose Frobenius phases contribute to the orientation. */
  readonly primary?: SignedEigenvalueCycle;
  /** For an exchanged pair a change of starting member may reverse the ambient orientation. */
  phaseIsOdd?(torus: TorusSignedCycle, variant: number): boolean;
  readonly capacity: number;
  readonly phases: readonly SymbolicElement[];
  relativeCycle(torus: TorusSignedCycle): RelativeSignedCycle | undefined;
  /** The product of cycle signs must match the rational form of an even orthogonal block. */
  readonly requiredSign?: 1 | -1;
  greenValue(cycles: readonly RelativeSignedCycle[]): LaurentPolynomial | OrientedGreenValues;
}

/**
 * Multiply Green factors in the group ring of determinant signs.
 * Two even spaces give AC+BD and AD+BC for pairs (A,B) and (C,D).
 * Even SO selects one coefficient. In odd SO the +1 line compensates
 * either determinant and the two contributions are added.
 */
function greenProducts(
  blocks: readonly SignedMatchingBlock[],
  cycles: readonly (readonly RelativeSignedCycle[])[],
): OrientedGreenValues {
  let direct = ONE;
  let reversed = ZERO;
  for (const [index, block] of blocks.entries()) {
    const green = block.greenValue(cycles[index]);
    if ('reversed' in green) {
      const even = direct.mul(green.direct).add(reversed.mul(green.reversed));
      reversed = direct.mul(green.reversed).add(reversed.mul(green.direct));
      direct = even;
    } else {
      direct = direct.mul(green);
      reversed = reversed.mul(green);
    }
  }
  return { direct, reversed };
}

/** A transient signed allocation. The arrays are shared with the traversal until the callback returns. */
export interface SignedBlockAllocation {
  readonly point: readonly SymbolicElement[];
  readonly indices: readonly number[];
  readonly cycles: readonly (readonly RelativeSignedCycle[])[];
  readonly remaining: readonly number[];
  readonly odd: boolean;
}

/** Assign marked slots before any remaining slots are summed locally.
 * Omit the initial parity when no determinant orientation is imposed. */
export function visitSignedBlockAllocations(
  blocks: readonly SignedMatchingBlock[],
  target: readonly TorusSignedCycle[],
  emit: (allocation: SignedBlockAllocation) => void,
  reverse?: boolean,
): void {
  const oriented = reverse !== undefined;
  const indices: number[] = [];
  const remaining = blocks.map((block) => block.capacity);
  const cycles = blocks.map((): RelativeSignedCycle[] => []);
  const point: SymbolicElement[] = [];
  const visit = (position: number, odd: boolean): void => {
    if (position === target.length) {
      emit({ point, indices, cycles, remaining, odd });
      return;
    }

    for (const [index, block] of blocks.entries()) {
      const relative = block.relativeCycle(target[position]);
      if (relative === undefined || relative.length > remaining[index]) {
        continue;
      }
      indices[position] = index;
      remaining[index] -= relative.length;
      cycles[index].push(relative);
      for (const [variant, value] of block.phases.entries()) {
        let next = odd;
        if (oriented && block.primary !== undefined) {
          next = odd !== reciprocalPhaseIsOdd(block.primary, variant, relative.length);
        }
        if (oriented && block.phaseIsOdd?.(target[position], variant)) {
          next = !next;
        }
        point[position] = value;
        visit(position + 1, next);
      }
      cycles[index].pop();
      remaining[index] += relative.length;
    }
  };
  visit(0, reverse ?? false);
}

/**
 * Allocate actual torus cycles to rational centralizer blocks without labeling
 * repeated eigenvalues. Each distinct point is emitted once; its coefficient
 * combines all allowed component transports. The budget counts output points.
 */
export function signedBlockMatches(
  blocks: readonly SignedMatchingBlock[],
  target: readonly TorusSignedCycle[],
  maximumTerms: number,
  orientation?: 'even' | 'odd' | 'unique',
): readonly SignedCycleMatch[] {
  const oriented = orientation !== undefined;
  const fixedSpace = blocks.some((block) => block.requiredSign !== undefined && !block.phaseIsOdd);
  let reverse: boolean | undefined;
  if (oriented) {
    reverse = target.reduce((odd, cycle) => odd !== cycle.oddFrame, orientation === 'odd');
  }

  // With only even positive torus cycles each unitary trace orbit must
  // return an even number of times. Its parity is then independent of
  // phases and allocations. Reject the other fork before enumerating it.
  if (oriented && !fixedSpace && target.every((c) => c.sign === 1 && c.length % 2 === 0)) {
    let odd = reverse ?? false;
    for (const block of blocks) {
      if (block.primary?.sign === -1) {
        if (block.capacity % 2 !== 0) {
          return Object.freeze([]);
        }
        odd = odd !== reciprocalPhaseIsOdd(block.primary, 0, block.capacity);
      }
    }
    if (odd) {
      return Object.freeze([]);
    }
  }

  const result = new Map<string, SignedCycleMatch>();
  const coefficients = new Map<string, OrientedGreenValues>();
  visitSignedBlockAllocations(
    blocks,
    target,
    ({ point, cycles, remaining, odd }) => {
      if (oriented && !fixedSpace && odd) {
        return;
      }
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
      // Cache both signs. Two phases of the same allocation can require
      // opposite transports even though their Green row partitions agree.
      let products = coefficients.get(cycleKey);
      if (products === undefined) {
        products = greenProducts(blocks, cycles);
        coefficients.set(cycleKey, products);
      }
      let coefficient = products.direct;
      if (!oriented) {
        coefficient = coefficient.add(products.reversed);
      } else if (odd) {
        coefficient = products.reversed;
      }
      result.set(key, Object.freeze({ point: Object.freeze([...point]), coefficient }));
    },
    reverse,
  );
  return Object.freeze([...result.values()]);
}
