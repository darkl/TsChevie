import type { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../algebra/Rational.js';

/** A named nonzero eigenvalue orbit and its Jordan partition over F_(q^degree). */
export interface GeneralLinearEigenvalueType {
  /** Distinct identifier for this orbit representative, such as a or x. */
  readonly eigenvalue: string;
  /** Exact Frobenius orbit length, imposed as a separate class condition. */
  readonly degree: number;
  /** Positive Jordan block sizes; their sum is the orbit's multiplicity. */
  readonly partition: readonly number[];
}

/** A multiplicative expression in nonzero eigenvalues; Frobenius means x -> x^q. */
export type EigenvalueExpression =
  | { readonly kind: 'constant'; readonly value: 1 | -1 }
  /** Unique root of a base-field multiplier in characteristic two, fixed by q-Frobenius. */
  | { readonly kind: 'even-square-root'; readonly value: EigenvalueExpression }
  | { readonly kind: 'power'; readonly value: EigenvalueExpression; readonly exponent: number }
  | { readonly kind: 'eigenvalue'; readonly name: string; readonly degree: number }
  | { readonly kind: 'frobenius'; readonly value: EigenvalueExpression; readonly power: number }
  | {
      readonly kind: 'norm';
      readonly value: EigenvalueExpression;
      readonly fromDegree: number;
      readonly toDegree: number;
    }
  | { readonly kind: 'product'; readonly factors: readonly EigenvalueExpression[] };

/** Finite-field existence assumptions, recorded separately from the formal sum. */
export type EigenvalueClassCondition =
  | { readonly kind: 'nonzero'; readonly eigenvalue: string }
  | { readonly kind: 'frobenius-orbit'; readonly eigenvalue: string; readonly degree: number }
  | { readonly kind: 'distinct-orbits'; readonly left: string; readonly right: string };

/** One exact Green coefficient multiplied by a formal value of the torus character. */
export interface DeligneLusztigExpressionTerm {
  /** Integer polynomial in the ambient field-size variable q. */
  readonly coefficient: LaurentPolynomial;
  /**
   * theta evaluated in the expression's ordered torus chart. GL uses one
   * coordinate per torusCycles entry, with F_(q^d) -> F_(q^l) when d divides l.
   * Constrained expressions use coordinates and coordinateWeights, including
   * the GSp multiplier and any coupled norm relation in that chart.
   */
  readonly theta: {
    readonly kind: 'theta';
    readonly argument: readonly EigenvalueExpression[];
  };
}

/** Exact data chosen after the q-free expression has been constructed. */
export interface DeligneLusztigExpressionSpecialization {
  /** Prime-power q; validates the separate class conditions. */
  readonly fieldSize: number | bigint;
  /** Multiplicative eigenvalues as phases r in Q/Z, representing exp(2*pi*i*r). */
  readonly eigenvalues: Readonly<Record<string, Rational | number | bigint>>;
  /**
   * Integral exponent on each ordered theta coordinate; omission means zero.
   * GL uses torusCycles; constrained expressions use coordinateWeights.
   * A character pulled back along Norm_(l/1) has exponent 1+q+...+q^(l-1).
   */
  readonly character?: readonly (number | bigint)[];
}

/** Specialization retains the individual theta values and exact summands. */
export interface SpecializedDeligneLusztigExpression {
  /** Validated prime-power field size. */
  readonly fieldSize: bigint;
  /** Character value at the mixed class, with signed Deligne-Lusztig normalization. */
  readonly value: CyclotomicNumber;
  /** Eigenvalue determinant, including all extension-field norm maps. */
  readonly determinant: CyclotomicNumber;
  /** Individual Green coefficients, phases and products before summation. */
  readonly terms: readonly {
    readonly coefficient: bigint;
    readonly theta: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}
