import type { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import type {
  HarishChandraCharacterParameter,
  UnipotentCharacter,
  UnipotentCharacterParameter,
  UnipotentCharacterFamily,
  UnipotentHarishChandraSeries,
} from './UnipotentCharacterTypes.js';

/** Character record with cyclotomic coefficients and half-integral field-size powers. */
export interface ExactUnipotentCharacter<
  Parameter extends UnipotentCharacterParameter = HarishChandraCharacterParameter,
> extends Omit<UnipotentCharacter<Parameter>, 'degree' | 'fakeDegree'> {
  /** Generic degree in the field size Q, represented exactly in v=sqrt(Q).
   * a/A remain the lowest/highest Q exponents, so they can be half integers. */
  readonly degree: CyclotomicHalfPolynomial;
  /** Signed fake degree in the almost-character indexing and preferred extension, in v=sqrt(Q). */
  readonly fakeDegree: CyclotomicHalfPolynomial;
}

/** Induction series whose relative reflection group can have a nonintegral Cartan matrix. */
export interface ExactUnipotentHarishChandraSeries
  extends Omit<UnipotentHarishChandraSeries, 'relativeCartan' | 'parameterExponents'> {
  /** Exact relative Cartan entries in literal CHEVIE numbering; I2(8) uses
   * [[2,-1],[-2-sqrt(2),2]], and the almost F4/B2 groups use symmetric root lengths. */
  readonly relativeCartan: readonly (readonly CyclotomicNumber[])[];
  /** Native CHEVIE Hecke exponents in v=sqrt(Q): [2,4] means Q,Q².
   * Empty arrays retain absent parameter data for almost-character series. */
  readonly parameterExponents: readonly number[];
}

/** Lusztig family with an exact cyclotomic Fourier block in literal source orientation. */
export interface ExactUnipotentCharacterFamily extends Omit<UnipotentCharacterFamily, 'fourier'> {
  /** Rows use almost-character slots, columns actual-character slots, both ordered
   * by characterIndices. The generic degrees satisfy D=S^T f; S need not be symmetric. */
  readonly fourier: readonly (readonly CyclotomicNumber[])[];
}

/** Family data shared by exact catalogs, independent of class, Green and ICC construction. */
export interface ExactUnipotentCharacterProvider<
  Parameter extends UnipotentCharacterParameter = HarishChandraCharacterParameter,
> {
  readonly characters: readonly ExactUnipotentCharacter<Parameter>[];
  readonly harishChandraSeries: readonly ExactUnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly ExactUnipotentHarishChandraSeries[];
  readonly families: readonly ExactUnipotentCharacterFamily[];
}
