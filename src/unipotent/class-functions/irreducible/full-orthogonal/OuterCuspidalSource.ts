import { LaurentPolynomial, ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { outerFixedPrimary } from './OuterClasses.js';
import {
  outerComponentBlocks,
  outerFixedComponentCoordinates,
  outerFixedParameter,
} from './OuterClassMarks.js';
import type { EvenFieldOrthogonalOuterClass } from './OuterTypes.js';

/**
 * The unit-normalized cuspidal Green source on the outer component of split O(2d²).
 * The rational origin is the all-split staircase of cyclic sizes 4d-2,...,2.
 * The split Frobenius comparison gives multiplier +1 for every even q.
 * See docs/outer-cuspidal-frobenius.md for the stalk and perverse trace conventions.
 */
export class EvenOrthogonalOuterCuspidalSource {
  /** Positive odd generalized Springer defect d, at least three. */
  readonly defect: number;
  /** Source rank d², with trivial relative Weyl group B0. */
  readonly rank: number;
  /** Required field characteristic. No numerical field size is selected. */
  readonly characteristic = 2 as const;
  /** Coset norm one, with denominator |SO(2d²,q)|. */
  readonly normalization = 'unit-norm' as const;
  /** Exact power d(d-1)(d+1)/3 of q in the positive unmarked stalk. */
  readonly stalkExponent: number;

  /**
   * Select a cuspidal source without enumerating a root datum or its classes.
   * @param defect Positive odd defect d, at least three.
   * @throws RangeError for another defect or an exponent exceeding polynomial precision.
   */
  constructor(defect: number) {
    if (!Number.isSafeInteger(defect) || defect < 3 || defect % 2 !== 1) {
      throw new RangeError('Select a positive odd cuspidal defect of at least three');
    }
    const d = BigInt(defect);
    const exponent = (d * (d - 1n) * (d + 1n)) / 3n;
    if (exponent > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new RangeError('The cuspidal stalk exponent exceeds safe polynomial precision');
    }
    this.defect = defect;
    this.rank = Number(d * d);
    this.stalkExponent = Number(exponent);
    Object.freeze(this);
  }

  /**
   * Evaluate q^a times the cuspidal component character on a supplied rational class.
   * The component character is negative on each marked staircase size congruent to 6 mod 8.
   * Cleanness gives zero on other valid unipotent supports at this source rank.
   * Raw torus Green functions and ordinary extension coefficients use their own evaluators.
   * @param parameter A characteristic-two outer unipotent class in the split source form.
   * @returns An immutable integer Laurent polynomial, valid at every even field size.
   * @throws RangeError for nonunipotent inputs, another rank, or invalid rational summands.
   */
  unitNormalizedTrace(parameter: EvenFieldOrthogonalOuterClass): LaurentPolynomial {
    if (
      parameter.kind !== 'even-field' ||
      !Array.isArray(parameter.cycles) ||
      parameter.cycles.length !== 0
    ) {
      throw new RangeError('Select a characteristic-two outer unipotent source-rank class');
    }
    const { fixed } = outerFixedPrimary(parameter.fixed, this.rank, 1);
    if (typeof fixed === 'string') {
      return ZERO;
    }
    const support = outerFixedParameter(fixed);
    if (
      support.partition.length !== this.defect ||
      support.epsilonZeroParts.length !== 0 ||
      support.partition.some((size, i) => size !== 4 * (this.defect - i) - 2)
    ) {
      return ZERO;
    }
    const coordinates = outerFixedComponentCoordinates(fixed, outerComponentBlocks(support));
    // d is odd, so the last block has positive sign. On s_i+s_last
    // the even one-based positions are exactly the negative generators.
    const sign = coordinates.reduce((value, bit, i) => (bit && i % 2 === 1 ? -value : value), 1n);
    return new LaurentPolynomial([sign], this.stalkExponent);
  }
}

/**
 * Select the normalized outer cuspidal source of split O(2d²) in characteristic two.
 * @param defect Positive odd defect d, at least three.
 * @returns Source metadata and supplied-class evaluation, without class enumeration.
 * @throws RangeError for an invalid defect or an unsafe polynomial exponent.
 * @example evenOrthogonalOuterCuspidalSource(3).unitNormalizedTrace({ kind: 'even-field', cycles: [], fixed: [{ kind: 'cyclic', length: 10, form: 'split' }, { kind: 'cyclic', length: 6, form: 'split' }, { kind: 'cyclic', length: 2, form: 'split' }] }).toString(); // 'q^8'
 */
export function evenOrthogonalOuterCuspidalSource(
  defect: number,
): EvenOrthogonalOuterCuspidalSource {
  return new EvenOrthogonalOuterCuspidalSource(defect);
}
