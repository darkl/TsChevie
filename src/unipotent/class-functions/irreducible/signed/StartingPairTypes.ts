import type { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { DeterminantJordanClass } from '../../catalogs/DeterminantClassLabels.js';
import type {
  EvenOrthogonalLabel,
  SymplecticSemisimpleCycleParameter,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { Sign, SignedSpinPrimary } from './SignedSpinTypes.js';

interface LinearScale {
  /** Scale of the absolute-trace additive character. Default +1. */
  readonly additiveCharacterSquareClass?: Sign;
}

/** Ordered pair of Corollary 16.8. The sign specifies the action of the kernel of Spin → Ω. */
export type SignedSpinStart = { readonly coveringSign: Sign } & (
  | (LinearScale & { readonly dimension: 3 })
  | (LinearScale & {
      readonly dimension: 4;
      /** Active rooted SL₂ in X ↦ A X Cᵗ. Index zero selects A. */
      readonly factor: 0 | 1;
      /** Square class of the scalar multiplying det(X) in the model of the quadratic form. */
      readonly determinantScale?: Sign;
    })
  | {
      readonly dimension: 5;
      /** Phase of the first oscillator at the split transvection, as in symplecticWeilExpression. */
      readonly phase?: Sign;
    }
  | (LinearScale & {
      readonly dimension: 6;
      /** First Whittaker or regular-datum row. The second has index j+2 modulo four. */
      readonly index: 0 | 1 | 2 | 3;
      /** Primitive length-five sign in the exterior square of the chosen determinant-cut origin. */
      readonly cutZeroSign: Sign;
    })
);

/** One actual point of the low-dimensional spin model, with its lift and rational class retained.
 * In dimension four supply the chosen SL₂ factor. The other carries the trivial row. */
export type SignedSpinStartingPoint = {
  readonly eigenvalues: DeligneLusztigExpressionSpecialization['eigenvalues'];
} & (
  | {
      readonly kind: 'type-a';
      /** Determinant-one SL₂, SL₄ or SU₄ class including its relative label power. */
      readonly parameter: DeterminantJordanClass;
      /** Jordan-basis determinant or Hermitian cut exponent of the class origin. */
      readonly originPower: number;
    }
  | {
      readonly kind: 'weil';
      /** Sp₄ rational Jordan parameter with marked self-dual eigenspaces. */
      readonly parameter: SymplecticSemisimpleCycleParameter;
    }
);

/** Both individual rows, their common degree, sum and signed difference. */
export interface SignedSpinStartingValue {
  readonly degree: ValuePolynomial;
  readonly values: readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial];
  readonly ordinary: CyclotomicHalfPolynomial;
  readonly difference: CyclotomicHalfPolynomial;
}

/** A low-dimensional ordered pair ready to supply the residual factor of signedSpinInduction. */
export interface SignedSpinStartingPair {
  readonly fieldSize: bigint;
  readonly dimension: 3 | 4 | 5 | 6;
  readonly coveringSign: Sign;
  readonly start: SignedSpinStart;
  /** Evaluate at any marked class of the specified spin model, even where the two rows agree. */
  at(point: SignedSpinStartingPoint): SignedSpinStartingValue;
  /** Difference at the reference point of the marked vector class. The outer induction applies
   * the residual conjugator, central lift and Clifford scalar exactly once. */
  residual(
    primary: readonly SignedSpinPrimary[],
    orientation: EvenOrthogonalLabel['orientation'],
  ): CyclotomicHalfPolynomial;
}

/** Reference-point construction and ordered evaluation in one exceptional isomorphism. */
export interface StartingModel {
  /** Read an actual spin point of the active group. */
  at(point: SignedSpinStartingPoint): SignedSpinStartingValue;
  /** Return a representative on the possible difference support, or omit it for a forced zero. */
  reference(
    primary: readonly SignedSpinPrimary[],
    orientation: EvenOrthogonalLabel['orientation'],
  ): SignedSpinStartingPoint | undefined;
}

/** Preserve the actual individual values as well as the two Clifford combinations. */
export function startingValue(
  degree: ValuePolynomial,
  first: CyclotomicHalfPolynomial,
  second: CyclotomicHalfPolynomial,
): SignedSpinStartingValue {
  const values: readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial] = Object.freeze([
    first,
    second,
  ]);
  return Object.freeze({
    degree,
    values,
    ordinary: first.add(second),
    difference: first.add(second.scale(-1)),
  });
}
