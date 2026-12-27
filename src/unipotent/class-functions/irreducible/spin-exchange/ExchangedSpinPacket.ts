import type { SpinCentralCharacter } from '../spin-central/SpinCentre.js';
import { packetCentre } from '../spin-central/SpinOrbits.js';
import type { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { VectorSpinNormCondition } from '../spin-expressions/SpinNorm.js';
import {
  packetValues,
  type SpecializedFaithfulSpinPacket,
} from '../spin-packets/FaithfulSpinPacket.js';
import {
  packetPoint,
  type SpinFieldResidue,
  type SpinPacketOrbit,
} from '../spin-packets/PacketShape.js';
import {
  packetPolynomials,
  packetRows,
  type FaithfulSpinPacketRow,
  type FaithfulSpinPacketTerm,
} from '../spin-packets/PacketTerms.js';
import { primitiveResolver } from './VectorDifferences.js';
import {
  primitiveComparisons,
  preparedSigns,
  type SpinPrimitiveComparison,
  type SpinPrimitiveMarks,
} from './PrimitiveComparisons.js';
import { exchangeDifferences } from './ExchangeDifferences.js';
import { exchangeOrdinary } from './ExchangeOrdinary.js';
import {
  exchangeSpectrum,
  exchangeResidues,
  type ExchangeSpectrum,
  type ExchangedSpinCondition,
  type ExchangedSpinCoordinate,
  type ExchangedSpinPacketLabel,
  type ExchangedSpinPacketPoint,
  type SignedSpinPacketLabel,
  type SignedSpinPacketPoint,
} from './ExchangeSpectrum.js';

/** A specialization of an ordered packet. Later mixed primitives use the
 * supplied SO columns of the even chain subgroup in (30.6). */
export type SignedSpinSpecialization = DeligneLusztigExpressionSpecialization & SpinPrimitiveMarks;

/** Exact ordered constituents and their signed differences on the chosen field. */
export interface SpecializedExchangedSpinPacket extends SpecializedFaithfulSpinPacket {
  /** First minus second per pair with all phases resolved and √q still formal. */
  readonly differences: readonly CyclotomicHalfPolynomial[];
}

/** Ordered Spin rows with optional fixed symbols, self-opposite slot and determinant coordinates. */
export class ExchangedSpinPacketExpression {
  readonly #spectrum: ExchangeSpectrum;
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
  readonly coveringSign: Sign;
  /** Central tests on every member, with diagonal orbits when fixed by the packet. */
  readonly centre: SpinCentralCharacter;
  /** Odd residue modulo eight on which the coefficients are defined. */
  readonly residue: SpinFieldResidue;
  /** Volume character for a faithful even-dimensional return. */
  readonly beta: CyclotomicNumber | undefined;
  /** Degree of each constituent. */
  readonly degree: ValuePolynomial;
  /** Field and class constraints before resolving the norm and quadratic marks. */
  readonly conditions: readonly SymbolicClassCondition[];
  /** The vector class must belong to the spinor kernel. */
  readonly normCondition: VectorSpinNormCondition;
  /** Reciprocal orbits with their required quadratic values on the return tori. */
  readonly orbits: readonly SpinPacketOrbit[];
  /** Exactly one k per four-set, including a pair of separate degree-e factors. */
  readonly characterCoordinates: readonly ExchangedSpinCoordinate[];
  /** Full periods and disjointness, checked even on zero signed support. */
  readonly characterConditions: readonly ExchangedSpinCondition[];
  /** Signed monomials of the ordered differences, including both graph sectors in D. */
  readonly differences: readonly (readonly FaithfulSpinPacketTerm[])[];
  /** Marked comparisons in increasing dependency order. Empty when left for specialization. */
  readonly primitiveComparisons: readonly SpinPrimitiveComparison[];
  /** Individual formulas in pair order, positive intertwiner first. */
  readonly rows: readonly FaithfulSpinPacketRow[];

  /** Construct the symbolic packet from a marked dual spectrum and rational class.
   * @throws RangeError for incompatible symbols, marks, dimensions or expansion limits. */
  constructor(
    label: SignedSpinPacketLabel,
    point: SignedSpinPacketPoint,
    residue: SpinFieldResidue,
    comparisons?: SpinPrimitiveMarks,
  ) {
    const spectrum = exchangeSpectrum(label, residue);
    const { order, coveringSign, condition } = spectrum;
    const { vector, ordinary, orbits } = packetPoint(order, point);
    const { sums, substitute } = exchangeOrdinary(spectrum, ordinary);
    const [first] = sums;
    this.#spectrum = spectrum;
    this.dimension = order.domain.dimension;
    this.form = order.form;
    this.coveringSign = coveringSign;
    this.centre = packetCentre(order, spectrum.volume);
    this.residue = residue;
    if (coveringSign === -1) {
      this.beta = order.sector?.beta.mul(spectrum.volume);
    }
    this.degree = polynomialCombination([[first.degree, new Rational(1, 2)]]);
    this.conditions = first.conditions;
    this.normCondition = first.normCondition;
    this.orbits = orbits;
    this.characterCoordinates = condition.coordinates;
    this.characterConditions = Object.freeze([condition]);
    this.differences = exchangeDifferences(spectrum, point, vector);
    this.primitiveComparisons = Object.freeze([]);
    if (comparisons !== undefined) {
      this.primitiveComparisons = primitiveComparisons(spectrum, this.differences, comparisons);
    }
    this.rows = packetRows(order, residue, sums, this.differences, substitute);
    Object.freeze(this);
  }

  #resolve(options: SignedSpinSpecialization) {
    const { q, values } = packetValues(this, options);
    const residues = exchangeResidues(this.#spectrum, q, options.character);
    let signs = primitiveResolver(this.#spectrum, q, options.calibrationPoint);
    if (this.primitiveComparisons.length !== 0) {
      if (options.calibrationPoint !== undefined) {
        throw new RangeError('The subgroup comparisons are already marked');
      }
      signs = preparedSigns(this.primitiveComparisons, q);
    }
    const all = packetPolynomials(
      [...this.rows, ...this.differences.map((terms) => ({ terms }))],
      q,
      values,
      residues,
      signs,
    );
    return {
      fieldSize: q,
      polynomials: Object.freeze(all.slice(0, this.rows.length)),
      differences: Object.freeze(all.slice(this.rows.length)),
    };
  }

  /** Resolve phases and sign tests while retaining exact coefficients in √q.
   * @throws RangeError for incompatible dual residues, field or class. */
  polynomialValues(options: SignedSpinSpecialization): readonly CyclotomicHalfPolynomial[] {
    return this.#resolve(options).polynomials;
  }

  /** Evaluate every constituent and its common degree. Omitted character residues are zero.
   * @throws RangeError for incompatible dual residues, field or class, even on zero support. */
  specialize(options: SignedSpinSpecialization): SpecializedExchangedSpinPacket {
    const packet = this.#resolve(options);
    const degree = this.degree.evaluate(packet.fieldSize).toBigInt();
    const values = Object.freeze(packet.polynomials.map((p) => p.evaluate(packet.fieldSize)));
    return Object.freeze({ centre: this.centre, ...packet, degree, values });
  }
}

/** Ordered Spin constituents on a marked class, including isolated
 * self-opposite slots, positive-covering graph pairs and faithful returns. */
export type SignedSpinPacketExpression = ExchangedSpinPacketExpression;

/** Construct each signed constituent before choosing q.
 * @param label Marked fixed symbol and optional self-opposite and exchanged factors.
 * @param point Cayley partitions, covering and spinor signs and the indicated local transports.
 * @param residue The odd residue of q modulo eight.
 * @param comparisons Supply the subgroup marks now to retain the exact primitive tests. Use {} for automatic graph comparisons.
 * @example
 * const packet = signedSpinPacketExpression(
 *   { symbol: [[2], [0]], coveringSign: 1 },
 *   { primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }], spinor: 1, lift: 1 },
 *   3,
 * );
 * packet.rows.length; // 4
 * @throws RangeError for an incompatible spectrum, class, marking or expansion bound. */
export function signedSpinPacketExpression(
  label: SignedSpinPacketLabel,
  point: SignedSpinPacketPoint,
  residue: SpinFieldResidue,
  comparisons?: SpinPrimitiveMarks,
): SignedSpinPacketExpression {
  return new ExchangedSpinPacketExpression(label, point, residue, comparisons);
}

/** Construct individual Spin rows for exchanged GL/U four-sets in arbitrary rank.
 * @param label One residue per matched orbit, a quadratic symbol and optional order-four slot.
 * @param point Marked Cayley class, determinant cuts and transport of the regular local systems.
 * @param residue Odd class of q modulo eight. The absolute-trace Gauss phase stays symbolic.
 * @param comparisons Supply the subgroup marks now to retain the exact primitive tests. Use {} for automatic graph comparisons.
 * @throws RangeError for an incompatible label, class, rational marks or expansion bound. */
export function exchangedSpinPacketExpression(
  label: ExchangedSpinPacketLabel,
  point: ExchangedSpinPacketPoint,
  residue: SpinFieldResidue,
  comparisons?: SpinPrimitiveMarks,
): ExchangedSpinPacketExpression {
  if (label.blocks.length === 0) {
    throw new RangeError('Supply at least one exchanged four-set');
  }
  return signedSpinPacketExpression(label, point, residue, comparisons);
}
