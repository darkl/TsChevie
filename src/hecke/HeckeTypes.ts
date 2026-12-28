import type { Word } from '../coxeter/Coxeter.js';
import type { MultivariateInput } from '../algebra/MultivariateTypes.js';
import type { MultivariateLaurentPolynomial } from '../algebra/MultivariateLaurentPolynomial.js';

/** Ordered roots (a_s,b_s) of the quadratic relation (T_s-a_s)(T_s-b_s)=0. */
export type HeckeParameterPair = readonly [MultivariateInput, MultivariateInput];
/** Exact immutable roots of one generator's quadratic relation. */
export type HeckeParameters = readonly (readonly [
  MultivariateLaurentPolynomial,
  MultivariateLaurentPolynomial,
])[];
/** A uniform normalized parameter q, or one ordered root pair per simple generator. */
export type HeckeAlgebraInput = MultivariateInput | readonly HeckeParameterPair[];
/** A standard-basis coefficient at the group element represented by word. */
export interface HeckeTermInput {
  readonly word: Word;
  readonly coefficient: MultivariateInput;
}
/** One nonzero standard-basis term, with a canonical reduced zero-based word. */
export interface HeckeTerm {
  readonly word: Word;
  readonly coefficient: MultivariateLaurentPolynomial;
}

/** Limits for the general finite-sum inverse over the rational Laurent ring.
 * The existing single-term inverse does not enumerate or spend these allowances. */
export interface HeckeInverseOptions {
  /** Maximum support-parabolic order before enumeration. Default 64.
   * This is a computation limit, independent of parameter values or the ambient order. */
  readonly maximumElements?: number | bigint;
  /** Maximum coefficient/word work. Default 1000000. Polynomial additions and
   * negations charge their input terms; multiplication charges monomial pairs
   * before convolution. Enumeration and input visits also spend allowance.
   * This does not bound rational bit complexity or total elapsed time. */
  readonly maximumOperations?: number | bigint;
}
