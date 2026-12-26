import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { finiteField } from '../../../../algebra/FiniteField.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { eigenvaluePhase, rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { returnSignAt, type SpinReturnSign } from '../spin/SpinReturnSigns.js';
import type { FaithfulGSpinCharacterExpression } from '../spin-expressions/FaithfulGSpinCharacter.js';
import type { FaithfulGSpinPower } from '../spin-expressions/FaithfulGSpinTerms.js';
import { quadraticGaussPower } from '../type-a/ordered/LinearTraceGauss.js';
import {
  attachmentAt,
  packetAttachment,
  packetExponent,
  type SpinPairAttachment,
} from './PacketOrdinary.js';
import type { VectorOrder } from '../spin-exchange/ExchangeSpectrum.js';
import type { PacketShape, SpinFieldResidue } from './PacketShape.js';

/** A marked exponent. A coordinate multiplies it by the corresponding free dual residue. */
export interface SpinPacketPower extends Omit<FaithfulGSpinPower, 'coordinate'> {
  readonly coordinate?: number;
}
type Power = SpinPacketPower;

/** Primitive-sign test on a square-multiplier exterior line, with d the initial index. */
export interface SpinPrimitiveSign {
  readonly kind: 'graph' | 'chain';
  readonly index: number;
  readonly seedSign: Sign;
  readonly core: number;
}

/** One collected term of an individual Spin character. Multiply the coefficient
 * by the indicated signs and the exponential of the summed powers in turns. */
export interface FaithfulSpinPacketTerm {
  readonly coefficient: Polynomial;
  readonly theta: {
    readonly kind: 'theta';
    /** Apply each exponent to the marked representative in [0,1) before reducing the sum. */
    readonly powers: readonly Power[];
    /** Multiply by the absolute-trace quadratic Gauss sum divided by √q. */
    readonly absoluteGauss?: true;
    /** Apply the indicated primitive orientation test before evaluation. */
    readonly primitiveSign?: SpinPrimitiveSign;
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

/** Combine terms with the same character, class phase and sign rules. */
export function collect(terms: Terms, theta: Theta, value: Polynomial): void {
  if (value.isZero) {
    return;
  }
  const { powers, sourceSign, attachment } = theta;
  const key = JSON.stringify([
    theta.absoluteGauss,
    theta.primitiveSign,
    sourceSign?.height,
    sourceSign?.form,
    attachment !== undefined,
    powers.map((p) => [p.coordinate, expressionKey(p.argument), p.exponent.toString()]).sort(),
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

/** Collect affine exponents and resolve fixed powers of −1 on the residue branch. */
export function packetPhase(
  residue: SpinFieldResidue,
  theta: Theta,
  coefficient: Polynomial,
): FaithfulSpinPacketTerm {
  const weights = new Map<string, Power>();
  for (const p of theta.powers) {
    const { argument } = p;
    let { exponent } = p;
    if (argument.kind === 'constant' && argument.value === 1) {
      continue;
    }
    if (
      argument.kind === 'constant' &&
      p.coordinate === undefined &&
      exponent.valuation >= 0 &&
      4n % exponent.denominator === 0n
    ) {
      coefficient = coefficient.scale(rootOfUnity(moduloOne(exponent.evaluate(residue).mul(half))));
      continue;
    }
    const key = JSON.stringify([p.coordinate, expressionKey(argument)]);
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
      weights.set(key, Object.freeze({ ...p, exponent }));
    }
  }
  return {
    coefficient,
    theta: Object.freeze({ ...theta, powers: Object.freeze([...weights.values()]) }),
  };
}

/** Average the ordinary sums in largest-single order. Transport only their
 * graph component, then add or subtract half of the corresponding difference. */
export function packetRows(
  order: PacketShape | VectorOrder,
  residue: SpinFieldResidue,
  sums: readonly Pick<FaithfulGSpinCharacterExpression, 'terms'>[],
  differences: readonly (Polynomial | readonly FaithfulSpinPacketTerm[])[],
  substitute: (p: FaithfulGSpinPower) => readonly Power[] = (p) => [
    { argument: p.argument, exponent: packetExponent(order, p.coordinate, p.exponent) },
  ],
): readonly FaithfulSpinPacketRow[] {
  const common = new Map<string, FaithfulSpinPacketTerm>();
  const directed = sums.map(() => new Map<string, FaithfulSpinPacketTerm>());
  const graph = new Map<string, FaithfulSpinPacketTerm>();
  for (const [index, sum] of sums.entries()) {
    for (const term of sum.terms) {
      const { theta, coefficient } = packetPhase(
        residue,
        { ...term.theta, powers: term.theta.powers.flatMap(substitute) },
        Polynomial.of(term.coefficient),
      );
      if ('matching' in order) {
        collect(directed[index], theta, coefficient.scale(half));
      } else if (order.equal) {
        collect(common, theta, coefficient.scale(half));
      } else {
        const part = coefficient.scale(quarter);
        collect(common, theta, part);
        collect(graph, theta, part.scale((-1) ** index));
      }
    }
  }

  let attach: Sign | SpinPairAttachment = 1;
  if (!('matching' in order) && !order.odd && graph.size !== 0) {
    attach = packetAttachment(order, residue);
  }
  const rows: FaithfulSpinPacketRow[] = [];
  for (const [pair, delta] of differences.entries()) {
    let base = common;
    if ('matching' in order) {
      base = directed[pair];
    } else if (graph.size !== 0) {
      base = new Map(common);
    }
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
      const weight = half.mul(spinor);
      if (delta instanceof Polynomial) {
        collect(terms, unit, delta.scale(weight));
      } else {
        for (const { theta, coefficient } of delta) {
          collect(terms, theta, coefficient.scale(weight));
        }
      }
      rows.push(Object.freeze({ pair, spinor, terms: Object.freeze([...terms.values()]) }));
    }
  }
  return Object.freeze(rows);
}

/** Resolve only the marked powers and sign tests. All q exponents in the coefficients survive. */
export function packetPolynomials(
  rows: readonly Pick<FaithfulSpinPacketRow, 'terms'>[],
  field: bigint,
  values: ReadonlyMap<string, Rational>,
  residues: readonly bigint[] = [],
  calibrate?: (rule: SpinPrimitiveSign) => Sign,
): readonly Polynomial[] {
  const source = returnSignAt(field);
  let attachment: Sign | undefined;
  let gauss: CyclotomicNumber | undefined;
  function resolve(row: Pick<FaithfulSpinPacketRow, 'terms'>): Polynomial {
    let value = new Polynomial([]);
    for (const { theta, coefficient } of row.terms) {
      let sign: number = source(theta.sourceSign);
      if (theta.primitiveSign !== undefined) {
        if (calibrate === undefined) {
          throw new Error('Missing primitive sign test');
        }
        sign *= calibrate(theta.primitiveSign);
      }
      if (theta.attachment !== undefined) {
        attachment ??= attachmentAt(theta.attachment, field, source);
        sign *= attachment;
      }
      let angle = new Rational(0);
      for (const power of theta.powers) {
        let turns = eigenvaluePhase(power.argument, field, values);
        if (power.coordinate !== undefined) {
          turns = turns.mul(residues[power.coordinate]);
        }
        angle = angle.add(turns.mul(power.exponent.evaluate(field)));
      }
      let scalar = rootOfUnity(moduloOne(angle)).mul(sign);
      if (theta.absoluteGauss) {
        gauss ??= quadraticGaussPower(finiteField(field, 0), 1, 1).coefficients[0];
        scalar = scalar.mul(gauss);
      }
      value = value.add(coefficient.scale(scalar));
    }
    return value;
  }
  return Object.freeze(rows.map(resolve));
}
