import { MultivariateLaurentPolynomial as Polynomial } from '../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../algebra/MultivariateTypes.js';
import type { Word } from '../coxeter/Coxeter.js';
import type { HeckeAlgebra } from './HeckeAlgebra.js';
import type { HeckeElement } from './HeckeElement.js';
import { HeckeBar } from './HeckeBar.js';
import type { HeckeNormalization, KazhdanLusztigOptions } from './KazhdanLusztigTypes.js';
import {
  barCoefficient,
  normalizedBasis,
  normalizedCoefficient,
  reducedWeight,
  reducedWord,
  symmetricCorrection,
  weightedContext,
} from './WeightedParameters.js';
import type { WeightedHeckeContext } from './WeightedParameters.js';

/**
 * One-variable bar involution and Kazhdan--Lusztig C-prime basis, with an
 * explicit positive integral weight function L on the simple reflections.
 * Write t_w=v^(-L(w))T_w in standard normalization. C'_w is bar invariant,
 * has leading term t_w, and has coefficients in v^(-1)Z[v^(-1)] below it
 * in Bruhat order. Results use the original algebra's standard coordinates.
 * Construction is lazy and uses the standard-basis multiplication kernel.
 */
export class KazhdanLusztigBasis {
  /** Original algebra, retaining the caller's Coxeter frame and parent identity. */
  readonly algebra: HeckeAlgebra;
  /** Positive weights L(s), copied in the original simple-generator order. */
  readonly weights: readonly number[];
  /** The ordered Laurent variable v; bar sends it to its inverse. */
  readonly variable: string;
  /** How the ambient algebra's standard generators are scaled. */
  readonly normalization: HeckeNormalization;
  readonly #context: WeightedHeckeContext;
  readonly #bar: HeckeBar;
  readonly #basis = new Map<string, HeckeElement>();

  /**
   * Require roots (v^(2L(s)),-1) in 'standard' mode (the default), or
   * (v^L(s),-v^(-L(s))) in 'normalized' mode. Weights must agree across odd
   * braid edges. The Laurent variable defaults to 'v'.
   * @throws RangeError for incompatible parameters, weights or normalization.
   * @example
   * const v = MultivariateLaurentPolynomial.variable('v');
   * const H = new HeckeAlgebra(new Coxeter('A',1), v.pow(2));
   * const C = new KazhdanLusztigBasis(H, [1]);
   * C.basis([0]).coefficient([]).toString(); // "v^-1"
   */
  constructor(
    algebra: HeckeAlgebra,
    weights: readonly number[],
    options: KazhdanLusztigOptions = {},
  ) {
    this.#context = weightedContext(algebra, weights, options);
    this.algebra = algebra;
    this.weights = this.#context.weights;
    this.variable = this.#context.variable;
    this.normalization = this.#context.normalization;
    this.#bar = new HeckeBar(this.#context);
    this.#basis.set('', algebra.one);
    Object.freeze(this);
  }

  /**
   * Return L(w), reducing the group word first; weight([s,s]) is zero.
   * @throws RangeError for invalid generators or an unsafe total integer weight.
   */
  weight(word: Word): number {
    return reducedWeight(this.#context, reducedWord(this.#context, word));
  }

  /**
   * Return t_w in the original algebra, reducing the supplied group word first.
   * @throws RangeError for invalid generators or unsafe Laurent exponents.
   */
  normalizedBasis(word: Word): HeckeElement {
    return normalizedBasis(this.#context, reducedWord(this.#context, word));
  }

  /**
   * Invert the Laurent powers of v and fix exact rational coefficients.
   * @throws RangeError for a coefficient containing a different variable.
   */
  barCoefficient(value: MultivariateInput): Polynomial {
    return barCoefficient(this.#context, value);
  }

  /**
   * Apply the semilinear, multiplicative involution v -> v^(-1),
   * T_w -> inverse(T_(w^(-1))). Bar images are cached independently
   * of C-prime construction.
   * @throws RangeError for a different parent or coefficients outside Q[v,v^(-1)].
   */
  bar(element: HeckeElement): HeckeElement {
    return this.#bar.apply(element);
  }

  /**
   * Return C'_w, in the original standard basis, at the supplied group element.
   * The word is reduced in W first. Multiplication of simple C-prime elements
   * is available through HeckeElement.mul and generally includes lower terms.
   * @throws RangeError for invalid simple-generator indices or unsafe weights.
   */
  basis(word: Word): HeckeElement {
    const reduced = reducedWord(this.#context, word);
    const key = reduced.join(',');
    const cached = this.#basis.get(key);
    if (cached !== undefined) {
      return cached;
    }
    const s = reduced[reduced.length - 1];
    const v = Polynomial.variable(this.variable);
    const simple = normalizedBasis(this.#context, [s]).add(v.pow(-this.weights[s]));
    let candidate = this.basis(reduced.slice(0, -1)).mul(simple);

    // The candidate is bar invariant with leading t_w. Remove a maximal-length
    // offending coefficient by its symmetric nonnegative part times C'_z.
    // This preserves bar invariance and changes only strictly shorter supports,
    // so descending length terminates even when a correction adds new terms.
    while (true) {
      let corrected = false;
      for (let i = candidate.terms.length - 1; i >= 0; i--) {
        const term = candidate.terms[i];
        if (term.word.length >= reduced.length) {
          continue;
        }
        const coefficient = normalizedCoefficient(this.#context, term.coefficient, term.word);
        const correction = symmetricCorrection(this.#context, coefficient);
        if (!correction.isZero) {
          candidate = candidate.sub(this.basis(term.word).scale(correction));
          corrected = true;
          break;
        }
      }
      if (!corrected) {
        break;
      }
    }
    this.#basis.set(key, candidate);
    return candidate;
  }
}
