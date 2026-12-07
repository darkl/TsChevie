import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';
import { finiteField, type FiniteField } from '../FiniteField.js';

/** Substitute q^degree exactly, retaining Laurent exponents and cyclotomic half-powers. */
export function factorOrbitPolynomial(
  p: CyclotomicHalfPolynomial,
  degree: number,
): CyclotomicHalfPolynomial {
  if (!Number.isSafeInteger(degree) || degree <= 0) {
    throw new RangeError('A factor-orbit extension degree must be a positive safe integer');
  }
  if (degree === 1 || p.coefficients.length === 0) {
    return p;
  }

  const coefficients = Array.from({ length: (p.coefficients.length - 1) * degree + 1 }, () =>
    CyclotomicNumber.of(0),
  );
  for (const [i, value] of p.coefficients.entries()) {
    coefficients[i * degree] = value;
  }
  return new CyclotomicHalfPolynomial(coefficients, p.valuation * degree);
}

/** Select the return provider's field q^degree, using the ordinary field validation boundary. */
export function factorOrbitField(field: FiniteField, degree: number): FiniteField;
export function factorOrbitField(
  field: FiniteField | undefined,
  degree: number,
): FiniteField | undefined;
export function factorOrbitField(
  field: FiniteField | undefined,
  degree: number,
): FiniteField | undefined {
  if (field === undefined) {
    return undefined;
  }
  return finiteField(field.q ** BigInt(degree), field.characteristic);
}

/** Transport a residue condition on q to the return field q^degree. */
export function factorOrbitResidue(residue: 1 | 2 | undefined, degree: number): 1 | 2 | undefined {
  if (residue === undefined || degree % 2 !== 0) {
    return residue;
  }
  return 1;
}
