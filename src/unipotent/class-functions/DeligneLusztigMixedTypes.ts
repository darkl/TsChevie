import type { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';
import type { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import type { Rational } from '../../algebra/Rational.js';
import type { MixedUnipotentClass } from '../../conjugacy/MixedClassTypes.js';
import type {
  SemisimpleTorusIntersectionOptions,
  SemisimpleTorusPoint,
  SemisimpleTorusTransport,
} from '../../rootdata/semisimple/tori/TorusIntersectionTypes.js';

/** Exact finite-torus character and complete enumeration limits for one mixed-class value. */
export interface DeligneLusztigMixedOptions extends SemisimpleTorusIntersectionOptions {
  /** Integral row in the original ambient character lattice; omission is the zero row.
   * Its value at t is exp(2*pi*i*<character,t>), using the library's exact phase convention.
   * Rows differing by the row lattice of q*F_T-I define the same finite character. */
  readonly character?: readonly (number | bigint)[];
  /** Actual owned connected label among the selected mixed class's members.
   * Omission uses its representative; a different member gives the same final class value. */
  readonly representative?: MixedUnipotentClass;
}

/** One connected-centralizer coset contribution, retaining its individual component transport. */
export interface DeligneLusztigMixedTerm {
  /** Original distinct torus point from the complete rational intersection. */
  readonly point: SemisimpleTorusPoint;
  /** Specific component correction and embedded connected-centralizer torus. */
  readonly transport: SemisimpleTorusTransport;
  /** Ordinary row in the connected centralizer's complete Green table. */
  readonly greenRow: number;
  /** Rational unipotent column in the same table, before semisimple-component fusion. */
  readonly greenColumn: number;
  /** Symbolic Green polynomial in sqrt(q), preserving its exact coefficients. */
  readonly green: CyclotomicHalfPolynomial;
  /** Exact ordinary Green value at the splitting's field size; integral in the supported scope. */
  readonly greenValue: CyclotomicNumber;
  /** Exact theta(t), with positive exponential phase. */
  readonly theta: CyclotomicNumber;
  /** Connected-coset normalization, equal to one for every separately enumerated transport. */
  readonly weight: Rational;
  /** weight*theta*greenValue; the result is the sum of these contributions. */
  readonly contribution: CyclotomicNumber;
}
