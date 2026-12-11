import { LaurentPolynomial, ONE } from '../../../../algebra/LaurentPolynomial.js';
import { typeAGreenValue } from '../../../type-a/TypeAGreenValues.js';
import type {
  ConstrainedExpressionData,
  SymplecticSemisimpleCycle,
  SymplecticSemisimpleCycleParameter,
} from '../ConstrainedExpressionTypes.js';
import { expressionKey } from '../SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import { reciprocalCyclePhases, type TorusSignedCycle } from './SignedCycleMatching.js';
import {
  cycleMultiplier,
  normalizedSymplecticCycle,
  nonSelfDualCycleConditions,
  cycleExpressionData,
  type SymplecticCycleContext,
  type SymplecticCycleMatch,
} from './SymplecticCycleData.js';

interface NormalizedBlock extends SymplecticSemisimpleCycle {
  readonly unipotentPartition: readonly number[];
}

/** Jordan sizes describe one GL/U block; validate before any torus allocation. */
function normalizedPartition(cycle: SymplecticSemisimpleCycle): readonly number[] {
  const partition = cycle.unipotentPartition;
  if (partition === undefined) {
    return Object.freeze(Array<number>(cycle.multiplicity).fill(1));
  }

  if (
    !Array.isArray(cycle.unipotentPartition) ||
    [...partition].some((part) => !Number.isSafeInteger(part) || part < 1) ||
    partition.reduce((sum, part) => sum + part, 0) !== cycle.multiplicity
  ) {
    throw new RangeError(
      'A unipotent partition must have positive integer parts summing to multiplicity',
    );
  }

  return Object.freeze([...partition].sort((a, b) => b - a));
}

/**
 * Group actual reciprocal Frobenius orbits, including a changed representative
 * F^i(a) or mu/F^i(a). Multiplicities are capacities, so identical eigenspaces
 * are never enumerated as labeled copies. The first representative is retained.
 */
function normalizedBlocks(
  parameter: SymplecticSemisimpleCycleParameter,
  rank: number,
  mu: SymbolicElement,
) {
  if ('unipotent' in parameter || 'unipotentClass' in parameter || 'relation' in parameter) {
    throw new RangeError(
      'Select unipotentPartition on each cycle; top-level unipotent selectors are unsupported',
    );
  }

  if (!Array.isArray(parameter.cycles) || parameter.cycles.length === 0) {
    throw new RangeError('Semisimple signed cycles must fill the defining rank');
  }

  const blocks: NormalizedBlock[] = [];
  const elements: SymbolicElement[] = [];
  const indices = new Map<string, number>();
  let total = 0;
  const inputCycles: readonly SymplecticSemisimpleCycle[] = parameter.cycles;
  for (const input of inputCycles) {
    const cycle = normalizedSymplecticCycle(input, mu);
    if (!Number.isSafeInteger(input.multiplicity) || input.multiplicity < 1) {
      throw new RangeError('A semisimple cycle multiplicity must be a positive safe integer');
    }
    total += cycle.length * input.multiplicity;
    if (total > rank) {
      throw new RangeError('Sum of cycle length times multiplicity must equal the defining rank');
    }

    const partition = normalizedPartition(input);
    elements.push(cycle.element);

    const key = JSON.stringify([
      cycle.length,
      cycle.sign,
      reciprocalCyclePhases(cycle, mu)
        .map((value) => expressionKey(value.expression))
        .sort(),
    ]);

    const index = indices.get(key);
    if (index === undefined) {
      indices.set(key, blocks.length);
      blocks.push(
        Object.freeze({
          ...cycle,
          multiplicity: input.multiplicity,
          unipotentPartition: partition,
        }),
      );
    } else {
      const previous = blocks[index];
      blocks[index] = Object.freeze({
        ...previous,
        multiplicity: previous.multiplicity + input.multiplicity,
        unipotentPartition: Object.freeze(
          [...previous.unipotentPartition, ...partition].sort((a, b) => b - a),
        ),
      });
    }
  }

  if (total !== rank) {
    throw new RangeError('Sum of cycle length times multiplicity must equal the defining rank');
  }

  return { blocks: Object.freeze(blocks), elements: Object.freeze([...elements, mu]) };
}

/**
 * Signed identity Green degree epsilon_C epsilon_T |C^F|_(p')/|T^F|.
 * A positive block is GL_m(q^d); a negative block is U_m(q^d). Their
 * prime-to-p factors are q^(di)-1 and q^(di)-(-1)^i respectively.
 * The GL rank sign is m-numberOfCycles; the unitary sign is floor(m/2)
 * plus the number of even cycles. Exact division constructs an integer
 * polynomial directly, with no full Green table or field specialization.
 */
function identityGreenDegree(
  block: SymplecticSemisimpleCycle,
  cycles: readonly number[],
): LaurentPolynomial {
  const factor = (i: number): LaurentPolynomial => {
    let constant = 1;
    if (block.sign === -1 && i % 2 !== 0) {
      constant = -1;
    }
    return new LaurentPolynomial([1], block.length * i).sub(constant);
  };
  let numerator = ONE;
  for (let i = 1; i <= block.multiplicity; i++) {
    numerator = numerator.mul(factor(i));
  }
  let denominator = ONE;
  for (const length of cycles) {
    denominator = denominator.mul(factor(length));
  }
  let parity = block.multiplicity - cycles.length;
  if (block.sign === -1) {
    parity =
      Math.floor(block.multiplicity / 2) + cycles.filter((length) => length % 2 === 0).length;
  }
  const result = numerator.divExact(denominator);
  if (parity % 2 !== 0) {
    return result.neg();
  }
  return result;
}

/** Keep identity degrees lazy; nonidentity classes share the ordinary type-A Green factors. */
function blockGreenValue(block: NormalizedBlock, cycles: readonly number[]): LaurentPolynomial {
  if (block.unipotentPartition.every((part) => part === 1)) {
    return identityGreenDegree(block, cycles);
  }

  return typeAGreenValue(
    {
      degree: block.length,
      partition: block.unipotentPartition,
      frobenius: block.sign,
    },
    cycles,
  );
}

/**
 * Allocate each actual torus cycle to one centralizer block. A length-L cycle
 * consumes k=L/d copies: positive blocks require a positive torus cycle;
 * negative blocks require sign (-1)^k. Each allocated coordinate has 2d
 * reciprocal phases. One point gives one Green term, with no permutation
 * multiplicity from equal eigenvalues. The budget counts distinct output points.
 */
function semisimpleMatches(
  blocks: readonly NormalizedBlock[],
  target: readonly TorusSignedCycle[],
  mu: SymbolicElement,
  maximumTerms: number,
): readonly SymplecticCycleMatch[] {
  const remaining = blocks.map((block) => block.multiplicity);
  const cycles = blocks.map((): number[] => []);
  const phases = blocks.map((block) => reciprocalCyclePhases(block, mu));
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
        cycles.map((partition) => [...partition].sort((a, b) => b - a)),
      );
      let coefficient = coefficients.get(cycleKey);
      if (coefficient === undefined) {
        coefficient = ONE;
        for (const [index, block] of blocks.entries()) {
          coefficient = coefficient.mul(blockGreenValue(block, cycles[index]));
        }
        coefficients.set(cycleKey, coefficient);
      }
      result.set(key, Object.freeze({ point: Object.freeze([...point]), coefficient }));
      return;
    }
    const torus = target[position];
    for (const [index, block] of blocks.entries()) {
      if (torus.length % block.length !== 0) {
        continue;
      }
      const copies = torus.length / block.length;
      if (copies > remaining[index] || torus.sign !== block.sign ** copies) {
        continue;
      }
      remaining[index] -= copies;
      cycles[index].push(copies);
      for (const value of phases[index]) {
        point[position] = value;
        visit(position + 1);
      }
      cycles[index].pop();
      remaining[index] += copies;
    }
  };
  visit(0);
  return Object.freeze([...result.values()]);
}

/** Construct arbitrary-rank mixed expressions with repeated non-self-dual eigenvalue orbits. */
export function semisimpleSymplecticCycleData(
  context: SymplecticCycleContext,
  parameter: SymplecticSemisimpleCycleParameter,
  maximumTerms: number,
): ConstrainedExpressionData {
  const mu = cycleMultiplier(context.frame, parameter.multiplier);
  const { blocks, elements } = normalizedBlocks(parameter, context.group.semisimpleRank, mu);
  return cycleExpressionData(
    context,
    {
      parameter: Object.freeze({ ...parameter, multiplier: mu, cycles: blocks }),
      multiplier: mu,
      elements,
      conditions: nonSelfDualCycleConditions(blocks, mu),
    },
    (target) => semisimpleMatches(blocks, target, mu, maximumTerms),
  );
}
