import type { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { DeligneLusztigExpressionTerm } from '../../../symbolic/ExpressionTypes.js';
import type { TrialityJordanContribution } from '../TrialityJordanContributions.js';

/** A row of the split-center series [3,*], with dual derived group SL2(q^3).
 * The one character exponent is chosen only at specialization, modulo q-1 and inversion. */
export interface TrialitySplitA1Character {
  readonly name: string;
  readonly unipotent: 'trivial' | 'steinberg';
}

/** Exclude 2k=0 modulo q-1; this is a row condition, separate from class availability. */
export interface TrialitySplitA1CharacterCondition {
  readonly kind: 'not-self-inverse';
  readonly coordinate: 0;
  readonly modulus: LaurentPolynomial;
}

/** A prescribed divisor whose multiples enlarge a cyclic-center dual centralizer. */
export interface TrialityA1CharacterDivisibilityCondition {
  readonly kind: 'not-divisible';
  readonly coordinate: 0;
  readonly divisor: LaurentPolynomial;
}

/** Shared exact residue exclusions; each A1 facade supplies its own modulus and divisor. */
export type TrialityA1CharacterCondition =
  | TrialitySplitA1CharacterCondition
  | TrialityA1CharacterDivisibilityCondition;

/** The cyclic character of the rational split center, in the original lattice marking. */
export interface TrialitySplitA1CharacterCoordinate {
  readonly name: string;
  readonly degree: 1;
  readonly modulus: LaurentPolynomial;
}

/** One exact ordinary coefficient times the single formal split-center character. */
export interface TrialitySplitA1CharacterTerm {
  readonly coefficient: RationalLaurentPolynomial;
  readonly theta: DeligneLusztigExpressionTerm['theta'];
}

/** One individual connected transport, before equal character arguments are collected. */
export interface TrialitySplitA1Contribution extends TrialitySplitA1CharacterTerm {
  readonly torus: RootDatumSubcoset;
  readonly transport: TrialityJordanContribution;
}

/** Exact coefficient of a raw Deligne–Lusztig character in the two-torus combination. */
export interface TrialitySplitA1Combination {
  readonly torus: RootDatumSubcoset;
  readonly coefficient: Rational;
}

/** Exact ordinary specialization, retaining the formal formula's individual summands. */
export interface SpecializedTrialitySplitA1Character {
  readonly fieldSize: bigint;
  readonly value: CyclotomicNumber;
  readonly terms: readonly {
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}

/** Shared cyclic center metadata, retaining the literal return-field degree of each facade. */
export interface TrialityA1CharacterCoordinate<Degree extends 1 | 2 | 3 | 6> {
  readonly name: string;
  readonly degree: Degree;
  readonly modulus: LaurentPolynomial;
}
