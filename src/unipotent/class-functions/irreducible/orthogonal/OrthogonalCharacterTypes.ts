import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type {
  OddOrthogonalJordanParameter,
  OddOrthogonalRegularCycleParameter,
  EvenOrthogonalRegularCycleParameter,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type { EvenOrthogonalJordanParameter } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../../symbolic/ExpressionTypes.js';
import type {
  SymplecticCharacterFactor,
  SymplecticCharacterCoordinate,
  SymplecticCharacterCondition,
  OrthogonalCharacterPower,
} from '../even-symplectic/EvenCharacterTypes.js';

/** A GL_m(q^d) or U_m(q^d) unipotent partition twisted by a determinant character. */
export type OrthogonalCharacterFactor = SymplecticCharacterFactor;

/** The unipotent label on one fixed dual eigenspace. */
export interface OrthogonalCharacterCore {
  readonly rank: number;
  /** Even SO only. Omission selects the split return form. */
  readonly form?: 'split' | 'nonsplit';
  /** Zero-based unipotentCharacters index on the corresponding SO vector group. */
  readonly characterIndex: number;
}

/** An odd-characteristic SO series with its optional spinor-norm twist. */
export interface OrthogonalJordanCharacter {
  /** Distinct reciprocal dual orbits. Their total rank plus both fixed ranks must fill the vector rank. */
  readonly factors: readonly OrthogonalCharacterFactor[];
  /** Positive dual eigenspace with its full unipotent character, including nonuniform terms. */
  readonly residual?: OrthogonalCharacterCore;
  /** Negative fixed dual space alongside a positive residual. In odd SO both labels use the corresponding odd vector groups. */
  readonly negative?: OrthogonalCharacterCore;
  /**
   * In even SO with two nondegenerate fixed symbols, + keeps the marked orders and −
   * transposes the negative symbol. Required exactly in this case.
   * This choice is distinct from the orientation of the SO embedding.
   */
  readonly constituent?: '+' | '-';
  /** Tensor the selected irreducible by the quadratic spinor-norm character. Odd characteristic only. */
  readonly spinorTwist?: boolean;
  /**
   * Even SO only. An isolated negative dual plane has a prescribed quadratic character.
   * Alongside a residual this abbreviates negative with rank 1 and characterIndex 0.
   */
  readonly negativePlane?: { readonly form: 'split' | 'nonsplit' };
  /**
   * Even SO has two embeddings related by one coordinate inversion.
   * Omission selects even. Odd SO permits only even, as its Weyl group contains that inversion.
   */
  readonly orientation?: 'even' | 'odd';
}

/** Already supported vector SO rational Jordan classes, retaining their Witt and component labels. */
export type OrthogonalValueParameter =
  | OddOrthogonalJordanParameter
  | OddOrthogonalRegularCycleParameter
  | EvenOrthogonalJordanParameter
  | EvenOrthogonalRegularCycleParameter;

/** A determinant-character coordinate, with its exact q-symbolic cyclic modulus. */
export type OrthogonalCharacterCoordinate = SymplecticCharacterCoordinate;

/** A dual-orbit condition applied before specializing any term, including an empty sum. */
export type OrthogonalCharacterCondition = SymplecticCharacterCondition;

/** One rational polynomial times formal determinant evaluations and any prescribed quadratic phases. */
export interface OrthogonalCharacterTerm {
  readonly coefficient: ValuePolynomial;
  /** When present, multiply the coefficient by the quadratic character of −1 in the base field. */
  readonly quadraticMinusOne?: true;
  /** Prescribed powers in the calibrated eigenvalue chart, including spinor and negative-plane phases. */
  readonly orthogonalPhase?: readonly OrthogonalCharacterPower[];
  readonly theta: { readonly kind: 'theta'; readonly argument: readonly EigenvalueExpression[] };
}

/** Exact ordinary value and its individual summands after checking class and dual character data. */
export interface SpecializedOrthogonalCharacterExpression {
  readonly fieldSize: bigint;
  readonly degree: bigint;
  readonly value: CyclotomicNumber;
  readonly terms: readonly {
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}

/** A q-free ordinary irreducible on a supplied rational class in the caller's vector lattice. */
export interface OrthogonalCharacterExpressionData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly character: OrthogonalJordanCharacter;
  readonly parameter: OrthogonalValueParameter;
  readonly degree: ValuePolynomial;
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  /** Class conditions, including odd characteristic, kept separately from dual character conditions. */
  readonly conditions: readonly SymbolicClassCondition[];
  /** Exact coefficient and formal determinant arguments, including cancellation between tori. */
  readonly terms: readonly OrthogonalCharacterTerm[];
  /** Validate the odd field, rational class and dual orbit conditions, then evaluate exact values. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression;
}
