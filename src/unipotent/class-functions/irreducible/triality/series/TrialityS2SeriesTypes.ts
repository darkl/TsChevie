import type { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { DeligneLusztigExpressionTerm } from '../../../symbolic/ExpressionTypes.js';
import type { TrialityJordanContribution } from '../TrialityJordanContributions.js';

/** One of the four odd-q dual involution rows. The two return fields are not interchangeable. */
export interface TrialityInvolutionCharacter {
  /** Unipotent row of the fixed rank-one dual factor over F_q. */
  readonly overQ: 'trivial' | 'steinberg';
  /** Unipotent row of the three-cycle dual factor over F_(q^3). */
  readonly overQ3: 'trivial' | 'steinberg';
}

/** An exact summand with the prescribed quadratic character in the original integral X basis. */
export interface TrialityInvolutionCharacterTerm {
  readonly coefficient: RationalLaurentPolynomial;
  readonly theta: DeligneLusztigExpressionTerm['theta'];
  /** Twice the fixed character weight: divide by two at odd q before pairing with theta.argument.
   * These are polynomial lattice coordinates, not independently selectable character residues. */
  readonly twiceCharacterWeight: readonly LaurentPolynomial[];
}

/** A raw Deligne–Lusztig summand in the four-torus transform. */
export interface TrialityInvolutionCombination {
  readonly torus: RootDatumSubcoset;
  readonly coefficient: Rational;
  /** Whether the rank-one return torus over F_q is split. */
  readonly splitOverQ: boolean;
  /** Whether the rank-one return torus over F_(q^3) is split. */
  readonly splitOverQ3: boolean;
  readonly twiceCharacterWeight: readonly LaurentPolynomial[];
}

/** One connected transport before any equal formal character values are collected. */
export interface TrialityInvolutionCharacterContribution extends TrialityInvolutionCharacterTerm {
  readonly torus: RootDatumSubcoset;
  readonly transport: TrialityJordanContribution;
}

/** Exact ordinary value and its individual quadratic-character contributions. */
export interface SpecializedTrialityInvolutionCharacter {
  readonly fieldSize: bigint;
  readonly value: CyclotomicNumber;
  readonly terms: readonly {
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}
