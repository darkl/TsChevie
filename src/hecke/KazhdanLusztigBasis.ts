import { MultivariateLaurentPolynomial as Polynomial } from '../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../algebra/MultivariateTypes.js';
import { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import { HeckeAlgebra } from './HeckeAlgebra.js';
import { bruhat, type Coxeter, type Word } from '../coxeter/Coxeter.js';
import type { HeckeTermInput } from './HeckeTypes.js';
import type { HeckeElement } from './HeckeElement.js';
import {
  cBasis,
  klCoordinates,
  klExpand,
  klConvention,
  klUpper,
} from './KazhdanLusztigConversions.js';
import { LongestTransform, dualConvention } from './KazhdanLusztigDual.js';
import { HeckeBar } from './HeckeBar.js';
import type {
  HeckeNormalization,
  KazhdanLusztigOptions,
  KazhdanLusztigConvention,
  KazhdanLusztigTerm,
} from './KazhdanLusztigTypes.js';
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
 * One-variable bar involution and the four finite Kazhdan–Lusztig bases, with an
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
  readonly #c = new Map<string, HeckeElement>();
  readonly #dual = new Map<string, HeckeElement>();
  #longest: LongestTransform | undefined;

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
   * Return C'_w by default, or native C, D and D' for c, d and dprime.
   * All results use the original standard basis. D and D' have upper
   * Bruhat support. Native D labels are trace-dual after word inversion.
   * The word is reduced in W first. Multiplication of simple C-prime elements
   * is available through HeckeElement.mul and generally includes lower terms.
   * @throws RangeError for invalid simple-generator indices or unsafe weights.
   */
  basis(word: Word, convention: KazhdanLusztigConvention = 'cprime'): HeckeElement {
    klConvention(convention);
    const reduced = reducedWord(this.#context, word);
    const key = reduced.join(',');
    if (klUpper(convention)) {
      const label = convention + ':' + key;
      let result = this.#dual.get(label);
      if (result === undefined) {
        this.#longest ??= new LongestTransform(this.#context);
        const complement = this.#longest.complement(reduced);
        let lower: KazhdanLusztigConvention = 'cprime';
        if (convention === 'dprime') {
          lower = 'c';
        }
        result = this.#longest.beta(this.basis(complement, lower));
        this.#dual.set(label, result);
      }
      return result;
    }
    if (convention === 'c') {
      let result = this.#c.get(key);
      if (result === undefined) {
        result = cBasis(this.#context, this.basis(reduced), reduced.length);
        this.#c.set(key, result);
      }
      return result;
    }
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
  /**
   * Return the canonical trace-dual to the specified native basis label.
   * For each family, algebra.tracePairing(basis(x,family), dualBasis(y,family))
   * is delta(x,y). This inverts y before selecting the native partner:
   * C pairs with D, and C-prime with D-prime, in either direction.
   * @throws RangeError for invalid words, conventions or unsafe weights.
   */
  dualBasis(word: Word, convention: KazhdanLusztigConvention = 'cprime'): HeckeElement {
    klConvention(convention);
    const reduced = reducedWord(this.#context, word);
    return this.basis([...reduced].reverse(), dualConvention(convention));
  }

  /**
   * Coefficient of t_y in the chosen KL basis element at w. Equal weights
   * give v^(d(length(y)-length(w)))P_{y,w}(v^(2d)) for C-prime.
   * Unequal weights retain the actual Laurent powers in this.variable.
   * D and D-prime use upper support instead of lower support.
   * Words denote group elements and are reduced first.
   * @throws RangeError for invalid words, conventions or unsafe weight sums.
   */
  normalizedCoefficient(
    lower: Word,
    upper: Word,
    convention: KazhdanLusztigConvention = 'cprime',
  ): Polynomial {
    klConvention(convention);
    const y = reducedWord(this.#context, lower),
      w = reducedWord(this.#context, upper);
    if (y.join(',') === w.join(',')) {
      return Polynomial.of(1);
    }
    const group = this.algebra.group;
    let small = y,
      large = w;
    if (klUpper(convention)) {
      small = w;
      large = y;
    }
    if (
      small.length > large.length ||
      !bruhat(group, group.wordtocoxelm(small), group.wordtocoxelm(large))
    ) {
      return Polynomial.of(0);
    }
    return normalizedCoefficient(this.#context, this.basis(w, convention).coefficient(y), y);
  }

  /**
   * Ordinary integer polynomial P_{y,w}(q) at a common positive weight d,
   * with q=v^(2d), in either ambient normalization. Returns zero off Bruhat
   * order and one on the diagonal. The result uses LaurentPolynomial's q.
   * @throws RangeError for unequal weights or invalid group words.
   */
  polynomial(lower: Word, upper: Word): LaurentPolynomial {
    const d = this.weights[0] ?? 1;
    if (this.weights.some((weight) => weight !== d)) {
      throw new RangeError(
        'Ordinary KL polynomials require equal weights; use normalizedCoefficient for unequal weights',
      );
    }
    const y = reducedWord(this.#context, lower),
      w = reducedWord(this.#context, upper);
    if (y.join(',') === w.join(',')) {
      return LaurentPolynomial.of(1);
    }
    const value = this.normalizedCoefficient(y, w);
    if (value.isZero) {
      return LaurentPolynomial.of(0);
    }
    const shift = BigInt(reducedWeight(this.#context, w)) - BigInt(reducedWeight(this.#context, y));
    const step = 2n * BigInt(d);
    const coefficients: bigint[] = [];
    for (const { powers, coefficient } of value.terms) {
      const exponent = BigInt(powers.find(([name]) => name === this.variable)?.[1] ?? 0) + shift;
      const k = Number(exponent / step);
      if (exponent < 0n || exponent % step !== 0n || !Number.isSafeInteger(k)) {
        throw new Error('Inconsistent equal-weight KL polynomial normalization');
      }
      while (coefficients.length <= k) {
        coefficients.push(0n);
      }
      coefficients[k] = coefficient.toBigInt();
    }
    return new LaurentPolynomial(coefficients);
  }

  /**
   * Invert the sparse triangular transition to any of the four KL bases.
   * Terms decrease in length for C/C-prime and increase for D/D-prime. Coefficients may use
   * additional central Laurent variables. The array and terms are immutable.
   * @throws RangeError for a different parent or invalid convention.
   */
  coordinates(
    element: HeckeElement,
    convention: KazhdanLusztigConvention = 'cprime',
  ): readonly KazhdanLusztigTerm[] {
    return klCoordinates(this, element, convention);
  }

  /**
   * Expand sparse coordinates in any KL basis into the original standard basis.
   * Canonicalize group-word labels, combine duplicates and omit zero terms.
   * @throws RangeError for invalid words, coefficients or convention.
   */
  expand(
    terms: readonly HeckeTermInput[],
    convention: KazhdanLusztigConvention = 'cprime',
  ): HeckeElement {
    return klExpand(this, terms, convention);
  }
}

let ordinaryBases: WeakMap<Coxeter, KazhdanLusztigBasis> | undefined;

/**
 * Return the ordinary Kazhdan–Lusztig polynomial P_{lower,upper}(q), with
 * exact integer coefficients. Canonicalize both group words. Zero is
 * returned outside Bruhat order and the diagonal is one. Reuse the lazy
 * equal-weight C-prime engine without enumerating the ambient group.
 * @throws RangeError for an invalid generator index.
 * @example
 * const W = new Coxeter('A',3);
 * kazhdanLusztigPolynomial(W, [], [1,0,2,1]).toString(); // "q + 1"
 */
export function kazhdanLusztigPolynomial(
  group: Coxeter,
  lower: Word,
  upper: Word,
): LaurentPolynomial {
  ordinaryBases ??= new WeakMap<Coxeter, KazhdanLusztigBasis>();
  let basis = ordinaryBases.get(group);
  if (basis === undefined) {
    basis = new KazhdanLusztigBasis(
      new HeckeAlgebra(group, Polynomial.variable('v').pow(2)),
      group.rank.map(() => 1),
    );
    ordinaryBases.set(group, basis);
  }
  return basis.polynomial(lower, upper);
}
