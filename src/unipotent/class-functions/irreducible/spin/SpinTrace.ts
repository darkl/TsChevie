import {
  CyclotomicHalfPolynomial,
  type CyclotomicHalfInput,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';

/** Clifford reconstruction for a fixed ordered pair, retaining the induction's own term type. */
export interface SpinTrace<Term> {
  /** Odd prime power used for the rational marks and phases. */
  readonly fieldSize: bigint;
  /** Value of the central character on the kernel of Spin → Ω. */
  readonly coveringSign: 1 | -1;
  /** Contributions in the order of the marked induction. */
  readonly terms: readonly Term[];
  /** First constituent minus second, in the specified involution order. */
  readonly difference: CyclotomicHalfPolynomial;

  /**
   * Recover the ordered pair (S + Δ)/2, (S − Δ)/2.
   * Supply the full ordinary sum S on the same marked class, including the covering lift.
   * With faithfulSpinCharacter, check `kind === 'sum'` and `constituentCount === 2`
   * for the selected pair before using its value here.
   */
  constituents(
    ordinary: CyclotomicHalfInput,
  ): readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial];

  /**
   * Compute Δ(x) times the complex conjugate of Δ(anchor).
   * Use the same pair and involution at both points. Reversing both orders preserves the result.
   * @throws RangeError if the fields or covering signs differ.
   */
  column(anchor: SpinTrace<Term>): CyclotomicHalfPolynomial;
}

const half = new Rational(1, 2);

/** Conjugate the cyclotomic coefficients while fixing the positive square root of q. */
export function conjugatePolynomial(value: CyclotomicHalfPolynomial): CyclotomicHalfPolynomial {
  return new CyclotomicHalfPolynomial(
    value.coefficients.map((coefficient) => coefficient.conjugate()),
    value.valuation,
  );
}

/** Resolve the two constituents in the order fixed by the signed difference. */
export function spinConstituents(
  difference: CyclotomicHalfPolynomial,
  ordinary: CyclotomicHalfInput,
): readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial] {
  const average = CyclotomicHalfPolynomial.of(ordinary).scale(half);
  const correction = difference.scale(half);
  return Object.freeze([average.add(correction), average.add(correction.scale(-1))]);
}

/** Common Clifford reconstruction and signed column pairing in a fixed central sector. */
export function spinTrace<Term extends { readonly contribution: CyclotomicHalfPolynomial }>(
  fieldSize: bigint,
  coveringSign: 1 | -1,
  terms: readonly Term[],
): SpinTrace<Term> {
  const difference = terms.reduce(
    (sum, t) => sum.add(t.contribution),
    new CyclotomicHalfPolynomial([]),
  );

  function constituents(
    ordinary: CyclotomicHalfInput,
  ): readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial] {
    return spinConstituents(difference, ordinary);
  }

  function column(anchor: SpinTrace<Term>): CyclotomicHalfPolynomial {
    if (fieldSize !== anchor.fieldSize || coveringSign !== anchor.coveringSign) {
      throw new RangeError('Choose an anchor in the same field and covering sector');
    }

    return difference.mul(conjugatePolynomial(anchor.difference));
  }

  return Object.freeze({
    fieldSize,
    coveringSign,
    terms: Object.freeze(terms),
    difference,
    constituents,
    column,
  });
}
