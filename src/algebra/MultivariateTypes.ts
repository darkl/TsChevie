import type { Rational } from './Rational.js';
import type { MultivariateLaurentPolynomial } from './MultivariateLaurentPolynomial.js';

/** An exact rational coefficient; number inputs must be safe integers. */
export type MultivariateScalar = Rational | bigint | number;
/** A rational scalar or an immutable multivariate Laurent polynomial. */
export type MultivariateInput = MultivariateLaurentPolynomial | MultivariateScalar;
/** Named integer Laurent powers. Repeated variables are combined on input. */
export type LaurentPowers = readonly (readonly [variable: string, exponent: number])[];
/** One input monomial, with an exact coefficient and possibly repeated powers. */
export interface MultivariateTermInput {
  readonly powers: LaurentPowers;
  readonly coefficient: MultivariateScalar;
}
/** A normalized nonzero monomial with sorted nonzero named powers. */
export interface MultivariateTerm {
  readonly powers: LaurentPowers;
  readonly coefficient: Rational;
}
/** Canonical sparse coefficients in an explicitly supplied variable order. */
export type CanonicalMultivariatePolynomial = readonly (readonly [
  exponents: readonly number[],
  coefficient: string,
])[];

/** Portable exact polynomial data, with an alphabetical named variable basis. */
export interface MultivariatePolynomialData {
  readonly variables: readonly string[];
  readonly terms: CanonicalMultivariatePolynomial;
}
