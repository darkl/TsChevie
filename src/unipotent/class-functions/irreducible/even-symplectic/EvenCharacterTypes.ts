import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type { SymplecticSemisimpleCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { DeligneLusztigExpressionTerm } from '../../symbolic/ExpressionTypes.js';

/** A central-dual GL_m(q^d) or U_m(q^d) factor, with its unipotent partition. */
export interface SymplecticCharacterFactor {
  readonly degree: number;
  readonly sign: 1 | -1;
  readonly partition: readonly number[];
  /** Name of its formal determinant character. */
  readonly character: string;
}

/** Jordan parameter defined by epsilon_G epsilon_M R_M^G(lambda tensor rho). */
export interface SymplecticJordanCharacter {
  /** Zero selects odd characteristic. Omission preserves the characteristic-two convention. */
  readonly characteristic?: 0 | 2;
  /** Unipotent row of Sp_(2r), indexed by unipotentCharacters(rootdatum('sp',2*r)). */
  readonly residual?: { readonly rank: number; readonly characterIndex: number };
  readonly factors: readonly SymplecticCharacterFactor[];
}

/** A determinant-character coordinate, with no choice of q or residue. */
export interface SymplecticCharacterCoordinate {
  readonly name: string;
  readonly degree: number;
  readonly sign: 1 | -1;
  readonly modulus: LaurentPolynomial;
}

/** Inspectable conditions making the dual Levi the full semisimple centralizer. */
export type SymplecticCharacterCondition =
  | {
      readonly kind: 'full-reciprocal-orbit';
      readonly coordinate: number;
      readonly degree: number;
      readonly sign: 1 | -1;
    }
  | { readonly kind: 'distinct-dual-orbits'; readonly left: number; readonly right: number };

/** A full ordinary irreducible contribution, including nonuniform unipotent terms. */
export interface SymplecticCharacterTerm {
  readonly coefficient: ValuePolynomial;
  readonly theta: DeligneLusztigExpressionTerm['theta'];
}

/** Exact values after the separate field, class and dual-character conditions pass. */
export interface SpecializedSymplecticCharacterExpression {
  readonly fieldSize: bigint;
  readonly value: CyclotomicNumber;
  readonly terms: readonly {
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}

/** Retained public data for a q-symbolic ordinary character value. */
export interface SymplecticCharacterExpressionData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: SymplecticJordanCharacter;
  readonly parameter: SymplecticSemisimpleCycleParameter;
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: readonly SymplecticCharacterCoordinate[];
  readonly characterConditions: readonly SymplecticCharacterCondition[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly SymplecticCharacterTerm[];
}

/** One rational type-A factor in a canonical mixed centralizer or inducing Levi. */
export interface EvenLeviFactor {
  readonly size: number;
  readonly degree: number;
  readonly sign: 1 | -1;
}
