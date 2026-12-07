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
