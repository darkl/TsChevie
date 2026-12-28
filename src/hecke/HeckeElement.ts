import type { Word } from '../coxeter/Coxeter.js';
import { MultivariateLaurentPolynomial as Polynomial } from '../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../algebra/MultivariateTypes.js';
import type { HeckeAlgebra } from './HeckeAlgebra.js';
import type { HeckeTerm, HeckeTermInput } from './HeckeTypes.js';
import { multiplyHeckeTerms, normalizeHeckeTerms, standardBasisWord } from './StandardBasis.js';

/** An immutable exact linear combination of standard-basis elements T_w. */
export class HeckeElement {
  /** Parent algebra; arithmetic requires the same parent object. */
  readonly algebra: HeckeAlgebra;
  /** Canonical reduced words and nonzero coefficients, sorted by length then word. */
  readonly terms: readonly HeckeTerm[];

  /**
   * Normalize group words and combine like coefficients in the given parent.
   * @throws RangeError for invalid words or malformed exact coefficient inputs.
   */
  constructor(algebra: HeckeAlgebra, terms: readonly HeckeTermInput[]) {
    this.algebra = algebra;
    this.terms = normalizeHeckeTerms(algebra.group, terms);
    Object.freeze(this);
  }

  /** Whether all standard-basis coefficients vanish. */
  get isZero(): boolean {
    return this.terms.length === 0;
  }

  #coerce(value: HeckeElement | MultivariateInput): HeckeElement {
    if (value instanceof HeckeElement) {
      if (value.algebra !== this.algebra) {
        throw new RangeError('Hecke arithmetic requires the same parent algebra');
      }
      return value;
    }
    return this.algebra.scalar(value);
  }

  /**
   * Add an element or embed an exact coefficient as a central multiple of T_1.
   * @throws RangeError for an element of a different parent algebra.
   */
  add(value: HeckeElement | MultivariateInput): HeckeElement {
    return new HeckeElement(this.algebra, [...this.terms, ...this.#coerce(value).terms]);
  }

  /** Take the coefficientwise additive inverse. */
  neg(): HeckeElement {
    return new HeckeElement(
      this.algebra,
      this.terms.map((term) => ({ word: term.word, coefficient: term.coefficient.neg() })),
    );
  }

  /**
   * Subtract an element or an exact central coefficient in this parent.
   * @throws RangeError for an element of a different parent algebra.
   */
  sub(value: HeckeElement | MultivariateInput): HeckeElement {
    return this.add(this.#coerce(value).neg());
  }

  /** Multiply every basis coefficient by an exact central scalar. */
  scale(value: MultivariateInput): HeckeElement {
    return new HeckeElement(
      this.algebra,
      this.terms.map((term) => ({ word: term.word, coefficient: term.coefficient.mul(value) })),
    );
  }

  /**
   * Multiply exactly using Coxeter right descents and the parent's quadratic roots.
   * @throws RangeError for an element of a different parent algebra.
   */
  mul(value: HeckeElement | MultivariateInput): HeckeElement {
    const other = this.#coerce(value);
    return new HeckeElement(
      this.algebra,
      multiplyHeckeTerms(this.algebra.group, this.algebra.parameters, this.terms, other.terms),
    );
  }

  /**
   * Invert one nonzero standard-basis term c T_w by reversing its generators.
   * The coefficient c and each encountered quadratic determinant a_s b_s
   * must be Laurent units. Use the lazy invertHeckeElement facade for bounded
   * inversion of sums; this synchronous single-term path remains available.
   * @throws RangeError for a nonsingleton support or a nonunit coefficient.
   */
  inverse(): HeckeElement {
    if (this.terms.length !== 1) {
      throw new RangeError('Inversion requires a nonzero single standard-basis term');
    }
    const { word, coefficient } = this.terms[0];
    let result = this.algebra.scalar(coefficient.pow(-1));
    for (let i = word.length - 1; i >= 0; i--) {
      const s = word[i],
        [a, b] = this.algebra.parameters[s];
      const inverse = this.algebra
        .scalar(a.add(b))
        .sub(this.algebra.generator(s))
        .scale(a.mul(b).pow(-1));
      result = result.mul(inverse);
    }
    return result;
  }

  /**
   * Raise to a nonnegative integer power, with exponent zero equal to T_1.
   * @throws RangeError for a negative, fractional or unsafe exponent.
   */
  pow(exponent: number): HeckeElement {
    if (!Number.isSafeInteger(exponent) || exponent < 0) {
      throw new RangeError('Hecke powers must be nonnegative safe integers');
    }
    let result = this.algebra.one;
    let base: HeckeElement = this;
    let n = exponent;
    while (n > 0) {
      if (n % 2 !== 0) {
        result = result.mul(base);
      }
      n = Math.floor(n / 2);
      if (n > 0) {
        base = base.mul(base);
      }
    }
    return result;
  }

  /**
   * Return the exact coefficient of T_w, or zero outside the support.
   * Reduce the supplied group word using the multiplication kernel's cache.
   * @throws RangeError for an invalid simple-generator index.
   */
  coefficient(word: Word): Polynomial {
    const normalized = standardBasisWord(this.algebra.group, word);
    const key = normalized.join(',');
    return this.terms.find((term) => term.word.join(',') === key)?.coefficient ?? Polynomial.of(0);
  }

  /** Compare normalized coefficients and parent identity; coefficient inputs are constants. */
  equals(value: HeckeElement | MultivariateInput): boolean {
    if (value instanceof HeckeElement && value.algebra !== this.algebra) {
      return false;
    }
    const other = this.#coerce(value);
    return (
      this.terms.length === other.terms.length &&
      this.terms.every(
        (term, i) =>
          term.word.join(',') === other.terms[i].word.join(',') &&
          term.coefficient.equals(other.terms[i].coefficient),
      )
    );
  }
}
