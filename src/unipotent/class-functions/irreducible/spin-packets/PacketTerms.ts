import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { eigenvaluePhase, rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { returnSignAt, type SpinReturnSign } from '../spin/SpinReturnSigns.js';
import type { FaithfulGSpinCharacterExpression } from '../spin-expressions/FaithfulGSpinCharacter.js';
import type {
  FaithfulGSpinTerm,
  FaithfulGSpinPower,
} from '../spin-expressions/FaithfulGSpinTerms.js';
import {
  attachmentAt,
  packetAttachment,
  packetExponent,
  type SpinPairAttachment,
} from './PacketOrdinary.js';
import type { PacketShape, SpinFieldResidue } from './PacketShape.js';

type Power = Omit<FaithfulGSpinPower, 'coordinate'>;

/** One collected term of an individual Spin character. Multiply the coefficient
 * by the indicated signs and the exponential of the summed powers in turns. */
export interface FaithfulSpinPacketTerm {
  readonly coefficient: Polynomial;
  readonly theta: {
    readonly kind: 'theta';
    /** Apply each exponent to the marked representative in [0,1) before reducing the sum. */
    readonly powers: readonly Power[];
    /** Ordinary source sign from the lower-height congruence. Defaults to +1. */
    readonly sourceSign?: SpinReturnSign;
    /** Pair assignment on a D graph term when the field residue alone does not decide it. */
    readonly attachment?: SpinPairAttachment;
  };
}

/** One member in packet order, indexed by its difference and eigenvalue of the intertwiner. */
export interface FaithfulSpinPacketRow {
  /** Zero-based index in differences. */
  readonly pair: number;
  readonly spinor: Sign;
  readonly terms: readonly FaithfulSpinPacketTerm[];
}

type Theta = FaithfulSpinPacketTerm['theta'];
type Terms = Map<string, FaithfulSpinPacketTerm>;
const half = new Rational(1, 2);
const quarter = new Rational(1, 4);
const unit: Theta = Object.freeze({ kind: 'theta', powers: Object.freeze([]) });

function collect(terms: Terms, theta: Theta, value: Polynomial): void {
  if (value.isZero) {
    return;
  }
  const { powers, sourceSign, attachment } = theta;
  const key = JSON.stringify([
    sourceSign?.height,
    sourceSign?.form,
    attachment !== undefined,
    powers.map((p) => [expressionKey(p.argument), p.exponent.toString()]).sort(),
  ]);
  const previous = terms.get(key);
  let coefficient = value;
  if (previous !== undefined) {
    coefficient = previous.coefficient.add(value);
  }
  if (coefficient.isZero) {
    terms.delete(key);
  } else {
    terms.set(key, Object.freeze({ coefficient, theta }));
  }
}

// The fixed powers of −1 have denominators dividing four. Their
// exponents modulo two therefore depend only on q modulo eight.
function phase(
  order: PacketShape,
  residue: SpinFieldResidue,
  term: FaithfulGSpinTerm,
): FaithfulSpinPacketTerm {
  let coefficient = Polynomial.of(term.coefficient);
  const weights = new Map<string, Power>();
  for (const p of term.theta.powers) {
    const { argument } = p;
    let exponent = packetExponent(order, p.coordinate, p.exponent);
    if (
      argument.kind === 'constant' &&
      exponent.valuation >= 0 &&
      4n % exponent.denominator === 0n
    ) {
      if (argument.value === -1) {
        coefficient = coefficient.scale(
          rootOfUnity(moduloOne(exponent.evaluate(residue).mul(half))),
        );
      }
      continue;
    }
    const key = expressionKey(argument);
    const old = weights.get(key)?.exponent;
    if (old !== undefined) {
      exponent = new RationalLaurentPolynomial(
        old.numerator.mul(exponent.denominator).add(exponent.numerator.mul(old.denominator)),
        old.denominator * exponent.denominator,
      );
    }
    if (exponent.isZero) {
      weights.delete(key);
    } else {
      weights.set(key, Object.freeze({ argument, exponent }));
    }
  }
  const theta = Object.freeze({ ...term.theta, powers: Object.freeze([...weights.values()]) });
  return { coefficient, theta };
}

/** Average the ordinary sums in largest-single order. Transport only their
 * graph component, then add or subtract half of the corresponding difference. */
export function packetRows(
  order: PacketShape,
  residue: SpinFieldResidue,
  sums: readonly FaithfulGSpinCharacterExpression[],
  differences: readonly Polynomial[],
): readonly FaithfulSpinPacketRow[] {
  const common = new Map<string, FaithfulSpinPacketTerm>();
  const graph = new Map<string, FaithfulSpinPacketTerm>();
  for (const [index, sum] of sums.entries()) {
    for (const term of sum.terms) {
      const { theta, coefficient } = phase(order, residue, term);
      if (order.equal) {
        collect(common, theta, coefficient.scale(half));
      } else {
        const part = coefficient.scale(quarter);
        collect(common, theta, part);
        collect(graph, theta, part.scale((-1) ** index));
      }
    }
  }

  let attach: Sign | SpinPairAttachment = 1;
  if (!order.odd && graph.size !== 0) {
    attach = packetAttachment(order, residue);
  }
  const rows: FaithfulSpinPacketRow[] = [];
  for (const [pair, delta] of differences.entries()) {
    const base = new Map(common);
    for (const { theta, coefficient } of graph.values()) {
      const part = coefficient.scale((-1) ** pair);
      if (typeof attach === 'number') {
        collect(base, theta, part.scale(attach));
      } else {
        collect(base, Object.freeze({ ...theta, attachment: attach }), part);
      }
    }
    for (const spinor of [1, -1] as const) {
      const terms = new Map(base);
      collect(terms, unit, delta.scale(half.mul(spinor)));
      rows.push(Object.freeze({ pair, spinor, terms: Object.freeze([...terms.values()]) }));
    }
  }
  return Object.freeze(rows);
}

/** Resolve only the marked powers and sign tests. All q exponents in the coefficients survive. */
export function packetPolynomials(
  rows: readonly FaithfulSpinPacketRow[],
  field: bigint,
  values: ReadonlyMap<string, Rational>,
): readonly Polynomial[] {
  const source = returnSignAt(field);
  let attachment: Sign | undefined;
  function resolve(row: FaithfulSpinPacketRow): Polynomial {
    let value = new Polynomial([]);
    for (const { theta, coefficient } of row.terms) {
      let sign: number = source(theta.sourceSign);
      if (theta.attachment !== undefined) {
        attachment ??= attachmentAt(theta.attachment, field, source);
        sign *= attachment;
      }
      let angle = new Rational(0);
      for (const power of theta.powers) {
        const turns = eigenvaluePhase(power.argument, field, values);
        angle = angle.add(turns.mul(power.exponent.evaluate(field)));
      }
      value = value.add(coefficient.scale(rootOfUnity(moduloOne(angle)).mul(sign)));
    }
    return value;
  }
  return Object.freeze(rows.map(resolve));
}
