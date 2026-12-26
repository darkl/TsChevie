import { LaurentPolynomial, ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import { typeAGreenValue } from '../../../type-a/TypeAGreenValues.js';
import type { SignedJordanCycle } from '../ConstrainedExpressionTypes.js';
import { expressionKey } from '../SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import { reciprocalCyclePhases, type TorusSignedCycle } from './SignedCycleMatching.js';
import { normalizedSignedCycle } from './SignedCycleData.js';
import { type SignedMatchingBlock, type RelativeSignedCycle } from './SignedBlockMatching.js';

/** A normalized GL/U primary with its descending Jordan partition retained explicitly. */
export interface NormalizedLinearBlock extends SignedJordanCycle {
  readonly unipotentPartition: readonly number[];
}

/** Jordan sizes describe one GL/U block; validate before any torus allocation. */
function normalizedPartition(cycle: SignedJordanCycle): readonly number[] {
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
export function normalizedLinearBlocks(
  parameter: { readonly cycles: readonly SignedJordanCycle[] },
  rank: number,
  mu: SymbolicElement,
) {
  if ('unipotent' in parameter || 'unipotentClass' in parameter || 'relation' in parameter) {
    throw new RangeError(
      'Select unipotentPartition on each cycle; top-level unipotent selectors are unsupported',
    );
  }

  if (!Array.isArray(parameter.cycles) || (parameter.cycles.length === 0 && rank !== 0)) {
    throw new RangeError('Semisimple signed cycles must fill the defining rank');
  }

  const blocks: NormalizedLinearBlock[] = [];
  const elements: SymbolicElement[] = [];
  const indices = new Map<string, number>();
  let total = 0;
  const inputCycles: readonly SignedJordanCycle[] = parameter.cycles;
  for (const input of inputCycles) {
    const cycle = normalizedSignedCycle(input, mu);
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
  block: Pick<SignedJordanCycle, 'sign' | 'length' | 'multiplicity'>,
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
/** Ordinary linear or unitary Green factor for one list of relative cycle lengths. */
export function blockGreenValue(
  block: Omit<NormalizedLinearBlock, 'element'>,
  cycles: readonly number[],
): LaurentPolynomial {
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
 * The return sign and relative torus cycle lengths determine the GL/U Green row.
 * A trace orbit allows both reciprocal choices. Type A supplies just one orbit
 * under q-power Frobenius (SL) or inverse Frobenius (U and SU).
 */
export function linearMatchingBlock(
  block: NormalizedLinearBlock,
  mu: SymbolicElement,
  phases: readonly SymbolicElement[] = reciprocalCyclePhases(block, mu),
): SignedMatchingBlock {
  return Object.freeze({ primary: block, ...linearGreenBlock(block, phases) });
}

/** Match one GL or GU Green factor with symbolic or marked rational starts. */
export function linearGreenBlock<Phase>(
  block: Omit<NormalizedLinearBlock, 'element'>,
  phases: readonly Phase[],
): SignedMatchingBlock<Phase> {
  return Object.freeze({
    capacity: block.multiplicity,
    phases,
    relativeCycle(torus: TorusSignedCycle): RelativeSignedCycle | undefined {
      if (torus.length % block.length !== 0) {
        return undefined;
      }
      const copies = torus.length / block.length;
      if (torus.sign !== block.sign ** copies) {
        return undefined;
      }
      return { length: copies, sign: torus.sign };
    },
    greenValue(cycles: readonly RelativeSignedCycle[]): LaurentPolynomial {
      return blockGreenValue(
        block,
        cycles.map((cycle) => cycle.length),
      );
    },
  });
}

/** One quotient Jordan type for a fixed rational line of a unipotent GL operator. */
export interface LinearJordanLineQuotient {
  readonly partition: readonly number[];
  readonly lineCount: LaurentPolynomial;
}

/** Shorten one Jordan block of each occurring size, with its exact fixed-line multiplicity.
 * The input is a normalized descending positive partition, as in normalizedLinearBlocks.
 * Lines of height h number q^(blocks greater than h) times [blocks of size h]_q. */
export function linearJordanLineQuotients(
  partition: readonly number[],
): readonly LinearJordanLineQuotient[] {
  const quotients: LinearJordanLineQuotient[] = [];
  for (const size of [...new Set(partition)].sort((a, b) => a - b)) {
    const greater = partition.filter((part) => part > size).length;
    const count = partition.filter((part) => part === size).length;
    const lineCount = q.pow(greater).mul(q.pow(count).sub(1).divExact(q.sub(1)));
    const shortened = [...partition];
    const index = shortened.indexOf(size);
    if (size === 1) {
      shortened.splice(index, 1);
    } else {
      shortened[index]--;
      shortened.sort((a, b) => b - a);
    }
    quotients.push(Object.freeze({ partition: Object.freeze(shortened), lineCount }));
  }
  return Object.freeze(quotients);
}
