import type { SpinCentralCharacter } from '../spin-central/SpinCentre.js';
import { packetCentre } from '../spin-central/SpinOrbits.js';
import type {
  CyclotomicHalfPolynomial,
  CyclotomicRadicalValue,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { checkNorm, type VectorSpinNormCondition } from '../spin-expressions/SpinNorm.js';
import { primaryQuadratic } from '../signed/SignedSpinDomain.js';
import { packetDifferences } from './PacketDifferences.js';
import { packetSums } from './PacketOrdinary.js';
import {
  packetPoint,
  packetShape,
  type FaithfulSpinPacketLabel,
  type FaithfulSpinPacketPoint,
  type SpinFieldResidue,
  type SpinPacketOrbit,
} from './PacketShape.js';
import { packetPolynomials, packetRows, type FaithfulSpinPacketRow } from './PacketTerms.js';

type Options = Pick<DeligneLusztigExpressionSpecialization, 'fieldSize' | 'eigenvalues'>;

/** Validate field, reciprocal orbits, quadratic characters and spinor norm before resolving phases. */
export function packetValues(
  packet: Pick<FaithfulSpinPacketExpression, 'orbits' | 'conditions' | 'residue' | 'normCondition'>,
  options: Options,
) {
  const { q, values } = validatedEigenvalues(
    packet.orbits.map((o) => o.element),
    packet.conditions,
    options,
  );
  if (q % 8n !== BigInt(packet.residue)) {
    throw new RangeError('The field size must have the selected residue modulo 8');
  }
  for (const orbit of packet.orbits) {
    const turns = eigenvaluePhase(orbit.element.expression, q, values);
    if (primaryQuadratic(orbit, turns, q) !== orbit.quadratic) {
      throw new RangeError('The eigenvalue has the wrong quadratic character on its return torus');
    }
  }
  checkNorm(packet.normCondition, symbolicConstant(1), q, values);
  return { q, values };
}

/** The individual values in involution order at a compatible prime power. */
export interface SpecializedFaithfulSpinPacket {
  /** Common central character and eligible finite quotient kernels. */
  readonly centre: SpinCentralCharacter;
  readonly fieldSize: bigint;
  /** Common degree of one constituent. */
  readonly degree: bigint;
  /** Phases resolved, coefficients still in powers of √q. */
  readonly polynomials: readonly CyclotomicHalfPolynomial[];
  readonly values: readonly CyclotomicRadicalValue[];
}

/** A split restriction at c²=μ, with arbitrary partition on x²=−μ.
 * Each pair has the positive involution first. Unequal D symbols have
 * two pairs, in the order Δ,HΔ of the marked orthogonal return. */
export class FaithfulSpinPacketExpression {
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
  readonly coveringSign = -1 as const;
  /** Canonical volume order, independent of the volume chosen to display beta. */
  readonly centre: SpinCentralCharacter;
  /** Required residue of the odd prime power q modulo eight. */
  readonly residue: SpinFieldResidue;
  /** Actual volume character in type D. */
  readonly beta: CyclotomicNumber | undefined;
  /** Degree of each individual character. */
  readonly degree: ValuePolynomial;
  readonly conditions: readonly SymbolicClassCondition[];
  /** The vector spinor norm must be one. */
  readonly normCondition: VectorSpinNormCondition;
  /** The quadratic value of each free eigenvalue is an additional class condition. */
  readonly orbits: readonly SpinPacketOrbit[];
  /** First minus second in each ordered pair. */
  readonly differences: readonly CyclotomicHalfPolynomial[];
  /** Individual formulas in the same order as spinPacket. */
  readonly rows: readonly FaithfulSpinPacketRow[];

  /** Normalize a faithful c,x label and construct all formulas on the specified field branch.
   * @throws RangeError for incompatible slots, class data, rational marks or expansion budget. */
  constructor(
    label: FaithfulSpinPacketLabel,
    point: FaithfulSpinPacketPoint,
    residue: SpinFieldResidue,
  ) {
    const order = packetShape(label, residue);
    const { vector, ordinary, orbits } = packetPoint(order, point);
    const sums = packetSums(order, ordinary);
    const [first] = sums;
    this.dimension = first.dimension;
    this.form = first.form;
    this.residue = residue;
    this.beta = order.sector?.beta;
    this.centre = packetCentre(order);
    this.degree = polynomialCombination([[first.degree, new Rational(1, 2)]]);
    this.conditions = first.conditions;
    this.normCondition = first.normCondition;
    this.orbits = orbits;
    this.differences = packetDifferences(order, point, vector);
    this.rows = packetRows(order, residue, sums, this.differences);
    Object.freeze(this);
  }

  #resolve(options: Options) {
    const { q, values } = packetValues(this, options);
    return { fieldSize: q, polynomials: packetPolynomials(this.rows, q, values) };
  }

  /** Resolve the residual signs and phases, retaining every q coefficient.
   * @throws RangeError for an invalid field or class, including on zero support. */
  polynomialValues(options: Options): readonly CyclotomicHalfPolynomial[] {
    return this.#resolve(options).polynomials;
  }

  /** Evaluate the full ordered packet and its common degree exactly.
   * @throws RangeError for a field or class outside the declared conditions. */
  specialize(options: Options): SpecializedFaithfulSpinPacket {
    const { fieldSize, polynomials } = this.#resolve(options);
    const degree = this.degree.evaluate(fieldSize).toBigInt();
    const values = Object.freeze(polynomials.map((p) => p.evaluate(fieldSize)));
    return Object.freeze({ centre: this.centre, fieldSize, degree, polynomials, values });
  }
}

/** Construct the individual Spin rows for a faithful quadratic return and optional order-four slot.
 * @param label Positive-rank symbol and optional partition, in the paired involution frame.
 * @param point Cayley primary classes, covering and spinor signs, and local transports.
 * @param residue Odd class of q modulo eight. No field size or eigenvalue logarithms are needed.
 * @example
 * const packet=faithfulSpinPacketExpression({symbol:[[2],[0]]},
 *   {primary:[{eigenvalue:1,partition:[7,1],signs:[1,1]}],lift:1,spinor:1},3);
 * packet.specialize({fieldSize:3,eigenvalues:{}}).values[0].toBigInt(); // -2n
 * @throws RangeError for incompatible symbols, marks, residue or missing local transports. */
export function faithfulSpinPacketExpression(
  label: FaithfulSpinPacketLabel,
  point: FaithfulSpinPacketPoint,
  residue: SpinFieldResidue,
): FaithfulSpinPacketExpression {
  return new FaithfulSpinPacketExpression(label, point, residue);
}
