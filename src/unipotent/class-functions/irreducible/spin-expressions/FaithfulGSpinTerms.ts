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
import {
  signedBlockMatches,
  type SignedMatchingBlock,
  type RelativeSignedCycle,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import { reverseUnitaryFrame } from '../orthogonal/OrthogonalCharacterTori.js';
import { positiveGreen } from '../quadratic/QuadraticGreen.js';
import { returnSignRules, type SpinReturnSign } from '../spin/SpinReturnSigns.js';
import type { FaithfulGSpinSpectrum } from './FaithfulGSpinSpectrum.js';
import type {
  OrthogonalCharacterFactor,
  OrthogonalValueParameter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinTermCounter } from '../spin/SpinEvaluation.js';
import { spinFixedBlock, spinFrameEntry } from '../spin/SpinReturnTori.js';

/** One summand in the angle, in turns. Multiply the indicated dual residue by
 * exponent(q) and the representative in [0,1) of the argument's logarithm.
 * Half powers use this marked representative before reduction modulo one. */
export interface FaithfulGSpinPower {
  /** Zero-based index into characterCoordinates. */
  readonly coordinate: number;
  readonly argument: EigenvalueExpression;
  readonly exponent: RationalLaurentPolynomial;
}

/** A polynomial times the optional source sign and exp(2πi times the sum of the marked powers). */
export interface FaithfulGSpinTerm {
  /** Includes the covering sign of the supplied lift. */
  readonly coefficient: ValuePolynomial;
  readonly theta: {
    readonly kind: 'theta';
    readonly powers: readonly FaithfulGSpinPower[];
    /** Multiply the torus phase by the sign selected by this congruence. Defaults to +1. */
    readonly sourceSign?: SpinReturnSign;
  };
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
  return { blocks, frames };
}

interface Position {
  readonly side: Sign;
  readonly blocks: readonly SignedMatchingBlock[];
}

// The odd residual space belongs to V₊. An even one may lie on either
// side, and reversal on V₋ always acts by the covering character.
function positions(
  data: ClassData,
  free: readonly SignedMatchingBlock[],
  height: number,
): Position[] {
  const even = data.marked.kind === 'even-orthogonal';
  const sides: Sign[] = [1];
  if (even && height > 0) {
    sides.push(-1);
  }
  const result: Position[] = [];
  for (const side of sides) {
    let plusHeight = 0;
    let minusHeight = 0;
    if (side === 1) {
      plusHeight = height;
    } else {
      minusHeight = height;
    }
    const { plus, minus } = data;
    const required = 2 * height * (height + Number(!even));
    if (plusHeight > 0 && (plus === undefined || plus.identity || plus.orbit.rank < required)) {
      continue;
    }
    if (minusHeight > 0 && (minus === undefined || minus.identity || minus.orbit.rank < required)) {
      continue;
    }
    const blocks = [...free];
    if (plus !== undefined && plus.orbit.rank > 0) {
      if (even) {
        blocks.push(spinFixedBlock(plus, 1, plusHeight));
      } else {
        blocks.push({
          ...orthogonalMatchingBlock(plus, 1),
          capacity: plus.orbit.rank - required,
          greenValue: (cycles) => positiveGreen(plus, height, cycles),
        });
      }
    }
    if (minus !== undefined) {
      blocks.push(spinFixedBlock(minus, -1, minusHeight));
    }
    result.push({ side, blocks });
  }
  return result;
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

// A c,−c cycle starts at logarithm 0 and alternates 0,1/2 in
// the normalized frame. In D a negative edge starts at 1/2 instead.
// Each edge q b_prev−b is integral. Multiplying its half by the
// odd multiplier residue preserves the sign in the same power chart.
function appendDoubled(
  powers: Powers,
  cycle: RelativeSignedCycle,
  at: Frame,
  multiplier: number,
  even: boolean,
): void {
  const { length, sign } = cycle;
  const first = Number(even && sign === -1);
  for (let j = first; j < length; j += 2) {
    let previous: Letter;
    if (j === 0) {
      const last = at(length - 1);
      previous = { argument: last.argument, direction: sign * last.direction };
    } else {
      previous = at(j - 1);
    }
    const current = at(j);
    powers.add(multiplier, previous.argument, q.mul(previous.direction));
    powers.add(multiplier, current.argument, ONE.mul(-current.direction));
  }
}

/** Collect equal torus phases after applying the kernel sign to each component transport. */
export function faithfulGSpinTerms(
  spectrum: FaithfulGSpinSpectrum,
  data: ClassData,
  scalar: SymbolicElement,
  lift: Sign,
  twist: boolean,
  maximumTerms: number,
): readonly FaithfulGSpinTerm[] {
  const { row } = spectrum;
  const { blocks, frames } = matching(data);
  const { marked } = data;
  const even = marked.kind === 'even-orthogonal';
  let sign: number = lift;
  let orientation: 'even' | 'odd' | undefined;
  if (even) {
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
  const rules = returnSignRules(maximumTerms);
  const byHeight = new Map<number, Position[]>();
  const multiplier = row.factors.length;
  for (const { source, doubled, free, coefficient } of spectrum.tori) {
    const { height } = source;
    let targets = byHeight.get(height);
    if (targets === undefined) {
      targets = positions(data, blocks, height);
      byHeight.set(height, targets);
    }
    const tori = [
      ...doubled.map((c) => ({ ...c, indices: [], oddFrame: false })),
      ...free.map((c) => ({ ...c, indices: [], oddFrame: reverseUnitaryFrame(row.factors, [c]) })),
    ];
    const weight = coefficient.mul(sign);
    for (const target of targets) {
      for (const match of signedBlockMatches(target.blocks, tori, maximumTerms, orientation)) {
        count();
        if (match.coefficient.isZero) {
          continue;
        }
        const powers = new Powers();
        for (const [i, c] of doubled.entries()) {
          appendDoubled(powers, c, frameAt(frames, match.point[i]), multiplier, even);
        }
        for (const [i, c] of free.entries()) {
          appendCycle(powers, c, row.factors, frameAt(frames, match.point[doubled.length + i]));
        }
        if (target.side === -1 && height % 2 !== 0) {
          // The negative residual volume contributes κ(−1).
          powers.add(multiplier, symbolicConstant(-1).expression, q.sub(1));
        }
        powers.add(multiplier, scalar.expression, ONE.mul(2));
        if (twist) {
          powers.add(multiplier + 1, scalar.expression, ONE.mul(4));
        }
        const phase = powers.finish();
        const sourceSign = rules(height, source.form);
        let key = phase.key;
        let theta: FaithfulGSpinTerm['theta'] = phase.theta;
        if (sourceSign !== undefined) {
          key = height + ':' + String(source.form) + ':' + key;
          theta = Object.freeze({ ...theta, sourceSign });
        }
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
  }
  return Object.freeze([...terms.values()]);
}
