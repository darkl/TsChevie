import { q, ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { SymplecticSemisimpleClassData } from '../../symbolic/symplectic/SymplecticSemisimpleCycles.js';
import { involutionBlock } from '../SymplecticInvolution.js';
import { valueProduct } from '../even-symplectic/EvenPolynomials.js';
import type { EvenClassBlock, EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import type { OrthogonalCharacterPower } from '../even-symplectic/EvenCharacterTypes.js';
import { inducedLocalTraces } from './LocalTraces.js';
import type { OrderedSymbolTerm } from './OrderedSymbolExpansion.js';

function triangular(r: number): number {
  return (r * (r + 1)) / 2;
}

export function residualSize(term: OrderedSymbolTerm): number {
  return triangular(term.plus) + triangular(term.minus);
}

/** Only self-dual blocks can contain part of the cuspidal support. */
export function supportIndices(
  blocks: readonly EvenClassBlock[],
  term: OrderedSymbolTerm,
): readonly number[] | undefined {
  const indices = blocks.map((block) => {
    if (block.kind === 'linear') {
      return 0;
    }
    const element = block.source.element.expression;
    if (element.kind !== 'constant') {
      throw new RangeError('Mark the Sp eigenspaces explicitly by +1 and −1');
    }
    if (element.value === 1) {
      return term.plus;
    }
    return term.minus;
  });
  if (
    indices.some((h, i) => triangular(h) > blocks[i].size) ||
    indices.reduce((sum, h) => sum + triangular(h), 0) !== residualSize(term)
  ) {
    return undefined;
  }
  return indices;
}

/** Localize the induced cuspidal function after fixing the torus point. */
export function localPositionValue(
  blocks: readonly EvenClassBlock[],
  indices: readonly number[],
  remaining: readonly number[],
  cycles: readonly (readonly RelativeSignedCycle[])[],
): ValuePolynomial {
  if (remaining.some((r, i) => r !== triangular(indices[i]))) {
    return ZERO;
  }
  return valueProduct(
    blocks.map((block, i) => {
      const h = indices[i];
      if (h === 0) {
        const value = block.matching.greenValue(cycles[i]);
        if ('reversed' in value) {
          throw new Error('Unexpected orthogonal Green orientation');
        }
        return value;
      }
      if (block.kind !== 'symplectic' || !block.source.unipotentClass) {
        throw new Error('A cuspidal support requires a marked rational Sp class');
      }
      const local = involutionBlock({
        rank: block.size,
        unipotentLabel: block.source.unipotentClass.label,
      });
      return inducedLocalTraces(block.size, local, h, cycles[i])[0];
    }),
  );
}

/** Power of the chosen Gauss root in the split IC normalization of §13.2. */
export function seedCoefficient(term: OrderedSymbolTerm, delta: 1 | -1): CyclotomicHalfPolynomial {
  const exponent = (r: number) => (r * (r + 1) * (2 * r + 1)) / 6;
  const e = exponent(term.plus) + exponent(term.minus);
  const unit = CyclotomicNumber.rootOfUnity(4, Number(delta === -1) * e);
  return CyclotomicHalfPolynomial.of(q.pow(0))
    .shift(e / 2)
    .scale(unit.mul(delta ** triangular(term.plus)))
    .scale(term.weight);
}

interface QuadraticAssignment {
  /** Fixed sign and power of κ(−1) contributed by the negative eigenspace. */
  readonly sign: number;
  readonly degree: number;
  readonly powers: readonly OrthogonalCharacterPower[];
}

/**
 * Restrict the quadratic character to each primary cyclic group. A transit of
 * relative length l has exponent multiplier 1 (mod 2) exactly when l is odd.
 * Inversion and Frobenius preserve this quadratic character.
 */
export function quadraticAssignments(
  data: SymplecticSemisimpleClassData,
  blocks: readonly EvenClassBlock[],
): (cycles: readonly EvenTorusCycle[], point: readonly SymbolicElement[]) => QuadraticAssignment {
  const indices = new Map<string, number>();
  for (const [i, b] of blocks.entries()) {
    if (b.kind === 'linear') {
      for (const phase of b.matching.phases) {
        indices.set(expressionKey(phase.expression), i);
      }
    }
  }
  return (cycles, point) => {
    let sign = 1,
      degree = 0;
    const odd = new Set<number>();
    for (const [i, c] of cycles.entries()) {
      if (c.factor !== -1) {
        continue;
      }
      const arg = point[i].expression;
      if (arg.kind === 'constant') {
        if (arg.value === -1) {
          sign *= c.sign;
          degree += c.length;
        }
        continue;
      }
      const index = indices.get(expressionKey(arg));
      if (index === undefined) {
        throw new Error('Missing signed primary for the quadratic character');
      }
      if ((c.length / blocks[index].degree) % 2 === 1 && !odd.delete(index)) {
        odd.add(index);
      }
    }
    const powers = data.parameter.cycles
      .filter((_, i) => odd.has(i))
      .map((c) =>
        Object.freeze({
          argument: c.element.expression,
          exponent: new RationalLaurentPolynomial(q.pow(c.length).sub(c.sign), 2),
        }),
      );
    return { sign, degree, powers: Object.freeze(powers) };
  };
}
