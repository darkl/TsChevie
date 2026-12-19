import type { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { DeligneLusztigExpressionTerm } from '../../../symbolic/ExpressionTypes.js';
import type { TrialityJordanContribution } from '../classes/TrialityClassTypes.js';

/** Shared exact coefficient and formal theta arguments; row-specific character metadata stays local. */
export interface TrialitySeriesTerm {
  readonly coefficient: RationalLaurentPolynomial;
  readonly theta: DeligneLusztigExpressionTerm['theta'];
}

/** A raw torus summand after the family's own Fourier and preferred-extension normalization. */
export interface TrialitySeriesCombination {
  readonly torus: RootDatumSubcoset;
  readonly coefficient: Rational;
}

/** One connected transport, retained even when its theta argument agrees with another transport. */
export interface TrialitySeriesContribution extends TrialitySeriesTerm {
  readonly torus: RootDatumSubcoset;
  readonly transport: TrialityJordanContribution;
}

/** Individual cyclic-character transports and their collected, nonzero formal terms. */
export interface TrialityCyclicSeriesTerms {
  readonly contributions: readonly TrialitySeriesContribution[];
  readonly terms: readonly TrialitySeriesTerm[];
}

/** Exact specialization with the same term order as the input formula. */
export interface SpecializedTrialitySeriesCharacter {
  readonly fieldSize: bigint;
  readonly value: CyclotomicNumber;
  readonly terms: readonly SpecializedTrialitySeriesTerm[];
}

/** A family's already evaluated coefficient and cyclic or quadratic character pairing. */
export interface TrialitySeriesValueTerm {
  readonly coefficient: Rational;
  readonly theta: CyclotomicNumber;
}

/** One exact summand and its product, before the total ordinary value is taken. */
export interface SpecializedTrialitySeriesTerm extends TrialitySeriesValueTerm {
  readonly contribution: CyclotomicNumber;
}
