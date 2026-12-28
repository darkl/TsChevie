import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../../algebra/MultivariateTypes.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { AsymptoticHeckeAlgebra } from './Algebra.js';
import { AsymptoticHeckeElement } from './Element.js';
import { normalizeAsymptoticTerms, multiplyAsymptoticTerms } from './SparseTerms.js';
import type {
  AsymptoticLaurentInput as Input,
  AsymptoticLaurentTerm,
  AsymptoticLaurentTermInput,
  AsymptoticModuleInput,
} from './Types.js';
/** Validate the coefficient ring without evaluating its Laurent variable. */
export function asymptoticCoefficient(
  algebra: AsymptoticHeckeAlgebra,
  input: MultivariateInput,
): P {
  const value = P.of(input),
    variable = algebra.cells.basis.variable;
  if (value.variables.some((s) => s !== variable)) {
    throw new RangeError(
      'Asymptotic coefficients must lie in Q[' + variable + ',' + variable + '^-1]',
    );
  }
  return value;
}
function isLaurent(value: Input): value is AsymptoticLaurentElement {
  return value instanceof AsymptoticLaurentElement;
}
function isIntegral(value: Input): value is AsymptoticHeckeElement {
  return value instanceof AsymptoticHeckeElement;
}
function element(
  algebra: AsymptoticHeckeAlgebra,
  terms: readonly AsymptoticLaurentTermInput[],
): AsymptoticLaurentElement {
  return new AsymptoticLaurentElement(algebra, terms);
}
/** Canonical terms for J action/trace inputs; group words select one based element. */
export function moduleTerms(
  algebra: AsymptoticHeckeAlgebra,
  input: AsymptoticModuleInput,
): readonly AsymptoticLaurentTerm[] {
  if (input instanceof AsymptoticLaurentElement || input instanceof AsymptoticHeckeElement) {
    if (input.algebra !== algebra) {
      throw new RangeError('Asymptotic actions require the same parent algebra');
    }
    return input.terms.map((t) => ({ word: t.word, coefficient: P.of(t.coefficient) }));
  }
  return [{ word: algebra.words[algebra.wordIndex(input)], coefficient: P.of(1) }];
}
/** Immutable sparse element of Q[v,v^-1]⊗J. The integral parent supplies
 * exactly the same word labels, leading constants and multiplication budget. */
export class AsymptoticLaurentElement {
  /** Integral parent supplying canonical words and leading multiplication. */
  readonly algebra: AsymptoticHeckeAlgebra;
  /** Fixed Laurent variable of the parent's weighted KL basis. */
  readonly variable: string;
  /** Nonzero exact Laurent coordinates in the parent's word order. */
  readonly terms: readonly AsymptoticLaurentTerm[];
  /** Canonicalize group words and combine exact coefficients in the parent's variable.
   * @throws RangeError for invalid words or coefficients involving another variable. */
  constructor(algebra: AsymptoticHeckeAlgebra, terms: readonly AsymptoticLaurentTermInput[]) {
    this.algebra = algebra;
    this.variable = algebra.cells.basis.variable;
    this.terms = normalizeAsymptoticTerms(
      algebra,
      terms,
      (c) => asymptoticCoefficient(algebra, c),
      (a, b) => a.add(b),
      (c) => c.isZero,
    );
    Object.freeze(this);
  }
  /** Whether every Laurent coefficient is zero. */
  get isZero(): boolean {
    return this.terms.length === 0;
  }
  #coerce(value: Input): AsymptoticLaurentElement {
    if (isLaurent(value) || isIntegral(value)) {
      if (value.algebra !== this.algebra) {
        throw new RangeError('Asymptotic arithmetic requires the same parent algebra');
      }
      if (isLaurent(value)) {
        return value;
      }
      return element(this.algebra, value.terms);
    }
    const c = asymptoticCoefficient(this.algebra, value);
    if (c.isZero) {
      return element(this.algebra, []);
    }
    return element(
      this.algebra,
      this.algebra.one.terms.map((t) => ({ word: t.word, coefficient: c.mul(t.coefficient) })),
    );
  }
  /** Sum in the same Laurent extension; scalars multiply its full signed unit. */
  add(other: Input): AsymptoticLaurentElement {
    return element(this.algebra, [...this.terms, ...this.#coerce(other).terms]);
  }
  /** Difference in the same parent. */
  sub(other: Input): AsymptoticLaurentElement {
    return this.add(this.#coerce(other).neg());
  }
  /** Additive inverse. */
  neg(): AsymptoticLaurentElement {
    return this.scale(-1);
  }
  /** Multiply all coefficients by one exact Laurent scalar. */
  scale(value: MultivariateInput): AsymptoticLaurentElement {
    const c = asymptoticCoefficient(this.algebra, value);
    return element(
      this.algebra,
      this.terms.map((t) => ({ word: t.word, coefficient: t.coefficient.mul(c) })),
    );
  }
  /** Bilinear product using the parent's existing integral structure constants. */
  mul(other: Input): AsymptoticLaurentElement {
    if (!isLaurent(other) && !isIntegral(other)) {
      return this.scale(other);
    }
    const right = this.#coerce(other);
    return element(
      this.algebra,
      multiplyAsymptoticTerms(
        this.algebra,
        this.terms,
        right.terms,
        (a, b) => a.mul(b),
        (a, n) => a.mul(n),
      ),
    );
  }
  /** Exact coefficient at a group-element label. */
  coefficient(word: Word): P {
    const w = this.algebra.words[this.algebra.wordIndex(word)];
    return this.terms.find((t) => t.word === w)?.coefficient ?? P.of(0);
  }
  /** Equality of coefficients and integral parent identity. */
  equals(other: AsymptoticLaurentElement): boolean {
    return (
      this.algebra === other.algebra &&
      this.terms.length === other.terms.length &&
      this.terms.every(
        (t, i) =>
          t.word === other.terms[i].word && t.coefficient.equals(other.terms[i].coefficient),
      )
    );
  }
  /** Unambiguous Laurent coordinates with zero-based word labels. */
  toString(): string {
    return (
      this.terms
        .map((t) => '(' + t.coefficient.toString() + ')*t[' + t.word.join(',') + ']')
        .join(' + ') || '0'
    );
  }
}
