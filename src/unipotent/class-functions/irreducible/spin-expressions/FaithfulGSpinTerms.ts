import { q, ONE, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { orthogonalMatchingBlock } from '../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import type { OrthogonalBlockChoice } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import {
  linearMatchingBlock,
  type NormalizedLinearBlock,
} from '../../symbolic/signed-cycles/LinearBlocks.js';
import { signedBlockMatches } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import {
  orthogonalInductionSign,
  reverseUnitaryFrame,
} from '../orthogonal/OrthogonalCharacterTori.js';
import type { OrthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import type {
  OrthogonalCharacterFactor,
  OrthogonalJordanCharacter,
  OrthogonalValueParameter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinTermCounter } from '../spin/SpinEvaluation.js';
import { spinFixedBlock, spinFrameEntry, spinTypeATori } from '../spin/SpinReturnTori.js';

/** One summand in the angle, in turns. Multiply the indicated dual residue by
 * exponent(q) and the representative in [0,1) of the argument's logarithm.
 * Half powers use this marked representative before reduction modulo one. */
export interface FaithfulGSpinPower {
  /** Zero-based index into characterCoordinates. */
  readonly coordinate: number;
  readonly argument: EigenvalueExpression;
  readonly exponent: RationalLaurentPolynomial;
}

/** A polynomial times exp(2πi times the sum of the marked powers). */
export interface FaithfulGSpinTerm {
  /** Includes the covering sign of the supplied lift. */
  readonly coefficient: ValuePolynomial;
  readonly theta: { readonly kind: 'theta'; readonly powers: readonly FaithfulGSpinPower[] };
}

interface ClassData {
  readonly marked: Extract<OrthogonalValueParameter, { stratum: 'semisimple-cycles' }>;
  readonly linear: { readonly blocks: readonly NormalizedLinearBlock[] };
  readonly plus: OrthogonalBlockChoice | undefined;
  readonly minus: OrthogonalBlockChoice | undefined;
}

interface Letter {
  readonly argument: EigenvalueExpression;
  readonly direction: number;
}

type Frame = (index: number) => Letter;

// Use the positive entries of each marked reciprocal pair. Inverting a
// phase in [0,1) before halving would change the lift by a central sign.
function matching(data: ClassData) {
  const unit = symbolicConstant(1);
  const frames = new Map<SymbolicElement, Frame>();
  const blocks = data.linear.blocks.map((primary) => {
    const block = linearMatchingBlock(primary, unit);
    const { length, sign } = primary;
    for (const [variant, phase] of block.phases.entries()) {
      frames.set(phase, (j) => {
        const { index, direction } = spinFrameEntry(length, sign, variant, j);
        return { argument: block.phases[2 * index].expression, direction };
      });
    }
    return block;
  });
  if (data.plus !== undefined && data.plus.orbit.rank > 0) {
    blocks.push(orthogonalMatchingBlock(data.plus, 1));
  }
  if (data.minus !== undefined) {
    blocks.push(spinFixedBlock(data.minus, -1));
  }
  return { blocks, frames };
}

function frameAt(frames: ReadonlyMap<SymbolicElement, Frame>, start: SymbolicElement): Frame {
  if (start.expression.kind === 'constant') {
    return () => ({ argument: start.expression, direction: 1 });
  }
  const frame = frames.get(start);
  if (frame === undefined) {
    throw new Error('Missing reciprocal frame for a marked torus start');
  }
  return frame;
}

interface Weight extends Pick<FaithfulGSpinPower, 'argument' | 'coordinate'> {
  readonly twice: LaurentPolynomial;
}

/** Accumulate twice the exponents in Z[q] so opposite half powers cancel exactly. */
class Powers {
  readonly #entries = new Map<string, Weight>();

  add(coordinate: number, argument: EigenvalueExpression, twice: LaurentPolynomial): void {
    if (twice.isZero || (argument.kind === 'constant' && argument.value === 1)) {
      return;
    }
    const key = coordinate + ':' + expressionKey(argument);
    const sum = (this.#entries.get(key)?.twice ?? ZERO).add(twice);
    if (sum.isZero) {
      this.#entries.delete(key);
    } else {
      this.#entries.set(key, { coordinate, argument, twice: sum });
    }
  }

  finish() {
    const weights = [...this.#entries];
    const key = JSON.stringify(weights.map(([k, w]) => [k, w.twice.toString()]).sort());
    const powers = weights.map(([, w]) =>
      Object.freeze({
        coordinate: w.coordinate,
        argument: w.argument,
        exponent: new RationalLaurentPolynomial(w.twice, 2),
      }),
    );
    return { key, theta: Object.freeze({ kind: 'theta' as const, powers: Object.freeze(powers) }) };
  }
}

// Pair the same edges as theta in SpinReturnTori. With μ=m/(q−1), m odd,
// the j-th normalized logarithm is q^j y−μ/2 modulo one. Summing the
// y-terms telescopes to (s q^L−1)y b_last. The constant part contributes
// −m Σ b_j/2 and, on a negative final edge, q μ b_last.
function appendCycle(
  powers: Powers,
  cycle: EvenTorusCycle,
  factors: readonly OrthogonalCharacterFactor[],
  at: Frame,
): void {
  const { factor, length, sign } = cycle;
  const primary = factors[factor];
  const ratio = q.pow(length).sub(sign).divExact(q.pow(primary.degree).sub(primary.sign)).mul(sign);
  const last = at(length - 1);
  powers.add(factor, last.argument, ratio.mul(2 * last.direction));
  const multiplier = factors.length;
  if (primary.sign === -1) {
    // A unitary return has y=(k+μ)/(q^d+1). The combined numerator
    // vanishes at q=1, even for a negative final edge.
    let shift = ratio;
    if (sign === -1) {
      shift = shift.add(q);
    }
    powers.add(multiplier, last.argument, shift.divExact(q.sub(1)).mul(2 * last.direction));
  }
  for (let j = 0; j < length; j++) {
    const b = at(j);
    powers.add(multiplier, b.argument, ONE.mul(-b.direction));
  }
}

/** Collect equal torus phases after applying the kernel sign to each component transport. */
export function faithfulGSpinTerms(
  domain: OrthogonalCharacterDomain,
  row: OrthogonalJordanCharacter,
  data: ClassData,
  scalar: SymbolicElement,
  lift: Sign,
  twist: boolean,
  maximumTerms: number,
): readonly FaithfulGSpinTerm[] {
  const { blocks, frames } = matching(data);
  const { marked } = data;
  let sign = lift * orthogonalInductionSign(domain, row.factors);
  let orientation: 'even' | 'odd' | undefined;
  if (marked.kind === 'even-orthogonal') {
    orientation = 'even';
    if ((marked.orientation === 'odd') !== (row.orientation === 'odd')) {
      orientation = 'odd';
    }
  } else if (
    data.minus?.orbit.labels[1] !== undefined &&
    marked.minusOne?.unipotentLabel === data.minus.orbit.labels[1]
  ) {
    sign = -sign;
  }
  const count = spinTermCounter(maximumTerms, 'Faithful GSpin intersections exceed maximumTerms');
  const terms = new Map<string, FaithfulGSpinTerm>();
  for (const { cycles, coefficient } of spinTypeATori(row.factors, maximumTerms)) {
    const tori = cycles.map((c) => ({
      ...c,
      indices: [],
      oddFrame: reverseUnitaryFrame(row.factors, [c]),
    }));
    const weight = coefficient.mul(sign);
    for (const match of signedBlockMatches(blocks, tori, maximumTerms, orientation)) {
      count();
      if (match.coefficient.isZero) {
        continue;
      }
      const powers = new Powers();
      for (const [i, c] of cycles.entries()) {
        appendCycle(powers, c, row.factors, frameAt(frames, match.point[i]));
      }
      powers.add(row.factors.length, scalar.expression, ONE.mul(2));
      if (twist) {
        powers.add(row.factors.length + 1, scalar.expression, ONE.mul(4));
      }
      const { key, theta } = powers.finish();
      const sum = polynomialCombination([
        [terms.get(key)?.coefficient ?? ZERO, 1],
        [match.coefficient, weight],
      ]);
      if (sum.isZero) {
        terms.delete(key);
      } else {
        terms.set(key, Object.freeze({ coefficient: sum, theta }));
      }
    }
  }
  return Object.freeze([...terms.values()]);
}
