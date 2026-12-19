import type { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { DeligneLusztigExpressionTerm } from '../../../symbolic/ExpressionTypes.js';
import type { TrialityJordanContribution } from '../classes/TrialityClassTypes.js';

/** The three ordered ordinary rows [4,0..2], labeled by the split dual A2 partition. */
export interface TrialitySplitA2Character {
  readonly name: string;
  /** [3] is trivial, [2,1] is the middle type-A row, and [1,1,1] is Steinberg in the dual factor. */
  readonly unipotent: readonly [3] | readonly [2, 1] | readonly [1, 1, 1];
}

/** Nonzero k modulo Phi3(q); k and -k give the same ordinary row. */
export interface TrialitySplitA2CharacterCondition {
  readonly kind: 'nonzero';
  readonly coordinate: 0;
  readonly modulus: LaurentPolynomial;
}

/** One cyclic norm-one character coordinate in the three-dimensional return field. */
export interface TrialitySplitA2CharacterCoordinate {
  readonly name: string;
  readonly degree: 3;
  readonly modulus: LaurentPolynomial;
}

/** A rational polynomial coefficient and the unevaluated common Phi3 character argument. */
export interface TrialitySplitA2CharacterTerm {
  readonly coefficient: RationalLaurentPolynomial;
  readonly theta: DeligneLusztigExpressionTerm['theta'];
}

/** A raw R_T(theta) coefficient chi_lambda(w)/|C_S3(w)|, retaining its torus marking. */
export interface TrialitySplitA2Combination {
  readonly torus: RootDatumSubcoset;
  readonly cycleType: readonly number[];
  readonly coefficient: Rational;
}

/** One individual rational transport and its Green factor before equal arguments are collected. */
export interface TrialitySplitA2Contribution extends TrialitySplitA2CharacterTerm {
  readonly torus: RootDatumSubcoset;
  readonly transport: TrialityJordanContribution;
}

/** An exact ordinary value after the class and nonzero Phi3 residue have both been validated. */
export interface SpecializedTrialitySplitA2Character {
  readonly fieldSize: bigint;
  readonly value: CyclotomicNumber;
  readonly terms: readonly {
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}

/** Shared cyclic return-field metadata, with a literal field degree for each A2 facade. */
export interface TrialityA2CharacterCoordinate<Degree extends 3 | 6> {
  readonly name: string;
  readonly degree: Degree;
  readonly modulus: LaurentPolynomial;
}
