import { integer } from '../../algebra/Rational.js';
import type { Word } from '../../coxeter/Coxeter.js';
import { normalizeAsymptoticTerms, multiplyAsymptoticTerms } from './SparseTerms.js';
import type { AsymptoticHeckeAlgebra } from './Algebra.js';
import type { AsymptoticTerm, AsymptoticTermInput, AsymptoticScalar } from './Types.js';

/** Shared brand check, outside the class for declaration-only ESM emit. */
function isElement(
  value: AsymptoticHeckeElement | AsymptoticScalar,
): value is AsymptoticHeckeElement {
  return value instanceof AsymptoticHeckeElement;
}

/** Immutable sparse integral element. Basis labels are actual group words;
 * arithmetic never substitutes their ordinary character values. */
export class AsymptoticHeckeElement {
  readonly algebra: AsymptoticHeckeAlgebra;
  readonly terms: readonly AsymptoticTerm[];
  /** Reduce group labels, combine duplicates and validate every integer. */
  constructor(algebra: AsymptoticHeckeAlgebra, terms: readonly AsymptoticTermInput[]) {
    this.algebra = algebra;
    this.terms = normalizeAsymptoticTerms(
      algebra,
      terms,
      integer,
      (a, b) => a + b,
      (n) => n === 0n,
    );
    Object.freeze(this);
  }
  /** Whether all integral coefficients vanish. */
  get isZero(): boolean {
    return this.terms.length === 0;
  }
  #coerce(other: AsymptoticHeckeElement | AsymptoticScalar): AsymptoticHeckeElement {
    if (isElement(other)) {
      if (other.algebra !== this.algebra) {
        throw new RangeError('Asymptotic arithmetic requires the same parent algebra');
      }
      return other;
    }
    return this.algebra.scalar(other);
  }
  /** Integral sum in the same parent; a scalar is a multiple of its full unit. */
  add(other: AsymptoticHeckeElement | AsymptoticScalar): AsymptoticHeckeElement {
    return this.algebra.element([...this.terms, ...this.#coerce(other).terms]);
  }
  /** Coefficientwise difference, retaining ordered canonical labels. */
  sub(other: AsymptoticHeckeElement | AsymptoticScalar): AsymptoticHeckeElement {
    return this.add(this.#coerce(other).neg());
  }
  /** Coefficientwise additive inverse. */
  neg(): AsymptoticHeckeElement {
    return this.scale(-1n);
  }
  /** Multiply each coefficient by an exact integral scalar. */
  scale(coefficient: AsymptoticScalar): AsymptoticHeckeElement {
    const c = integer(coefficient);
    return this.algebra.element(
      this.terms.map((t) => ({ word: t.word, coefficient: t.coefficient * c })),
    );
  }
  /** Multiply using exact leading structure constants; no dense matrix is built. */
  mul(other: AsymptoticHeckeElement | AsymptoticScalar): AsymptoticHeckeElement {
    if (!(other instanceof AsymptoticHeckeElement)) {
      return this.scale(other);
    }
    const right = this.#coerce(other);
    return this.algebra.element(
      multiplyAsymptoticTerms(
        this.algebra,
        this.terms,
        right.terms,
        (a, b) => a * b,
        (a, n) => a * n,
      ),
    );
  }

  /** Coefficient of the canonical group element represented by word. */
  coefficient(word: Word): bigint {
    const canonical = this.algebra.words[this.algebra.wordIndex(word)];
    return this.terms.find((t) => t.word === canonical)?.coefficient ?? 0n;
  }
  /** Exact equality in the same parent algebra. */
  equals(other: AsymptoticHeckeElement): boolean {
    return (
      this.algebra === other.algebra &&
      this.terms.length === other.terms.length &&
      this.terms.every(
        (t, i) => t.word === other.terms[i].word && t.coefficient === other.terms[i].coefficient,
      )
    );
  }
  /** Stable zero-based word labels, independent of external cell numbering. */
  toString(): string {
    let text = '';
    for (const { word, coefficient } of this.terms) {
      let absolute = coefficient,
        sign = '';
      if (coefficient < 0n) {
        sign = '-';
        absolute = -coefficient;
      } else if (text.length !== 0) {
        sign = '+';
      }
      let factor = '';
      if (absolute !== 1n) {
        factor = absolute.toString() + '*';
      }
      text += sign + factor + 't[' + word.join(',') + ']';
    }
    return text || '0';
  }
}
