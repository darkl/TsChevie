import type { HeckeParameters } from '../HeckeTypes.js';
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';

/**
 * Recognize an exact Laurent-monomial quotient, even with nonmonomial factors.
 * Matching one numerator term to each denominator term supplies the candidates.
 * Multiplication checks the complete identity, so term ordering makes no choice.
 */
export function monomialQuotient(
  numerator: Polynomial,
  denominator: Polynomial,
): Polynomial | undefined {
  if (denominator.isZero) {
    return undefined;
  }
  if (numerator.isZero) {
    return Polynomial.of(0);
  }
  if (numerator.terms.length !== denominator.terms.length) {
    return undefined;
  }
  const first = numerator.terms[0];
  for (const term of denominator.terms) {
    const quotient = new Polynomial([
      {
        coefficient: first.coefficient.div(term.coefficient),
        powers: [...first.powers, ...term.powers.map(([name, e]) => [name, -e] as const)],
      },
    ]);
    if (denominator.mul(quotient).equals(numerator)) {
      return quotient;
    }
  }
  return undefined;
}

/** Integer Newton iteration, retaining coefficients beyond Number precision. */
function integerSquareRoot(n: bigint): bigint {
  let value = n;
  let next = (value + 1n) / 2n;
  while (next < value) {
    value = next;
    next = (value + n / value) / 2n;
  }
  return value;
}

/**
 * Extract the monomial square root with positive rational coefficient.
 * Zero has root zero. Undefined means the root is outside this monomial domain.
 * This helper makes no choice of a preferred extension for a character family.
 */
export function monomialSquareRoot(value: Polynomial): Polynomial | undefined {
  if (value.isZero) {
    return Polynomial.of(0);
  }
  if (value.terms.length !== 1) {
    return undefined;
  }
  const term = value.terms[0];
  if (term.coefficient.numerator < 0n || term.powers.some(([, e]) => e % 2 !== 0)) {
    return undefined;
  }
  const numerator = integerSquareRoot(term.coefficient.numerator);
  const denominator = integerSquareRoot(term.coefficient.denominator);
  if (
    numerator * numerator !== term.coefficient.numerator ||
    denominator * denominator !== term.coefficient.denominator
  ) {
    return undefined;
  }
  return new Polynomial([
    {
      powers: term.powers.map(([name, e]) => [name, e / 2] as const),
      coefficient: new Rational(numerator, denominator),
    },
  ]);
}

/**
 * Native E7 and E8 splitting root r with r^2=-ab. The normalized root is v=r/(-b).
 * An explicit choice takes precedence and fixes the ordered root-sensitive rows.
 * Otherwise recognize the monomial quotient q=-a/b, extract its positive-
 * coefficient root and multiply by -b. Polynomial common factors cancel exactly.
 * Zero determinant has root zero, including at a zero second quadratic root.
 * Undefined means the normalized monomial root is unavailable in this Laurent ring.
 * @throws RangeError for an explicit choice that does not square to -ab.
 */
export function commonRootParameter(
  roots: HeckeParameters[number],
  chosen: Polynomial | undefined,
): Polynomial | undefined {
  const [a, b] = roots;
  const determinant = a.mul(b).neg();
  if (chosen !== undefined) {
    if (!chosen.pow(2).equals(determinant)) {
      throw new RangeError('rootParameter must square to -ab for the ordered roots (a,b)');
    }
    return chosen;
  }
  if (determinant.isZero) {
    return Polynomial.of(0);
  }
  const ratio = monomialQuotient(a.neg(), b);
  if (ratio !== undefined) {
    const normalized = monomialSquareRoot(ratio);
    if (normalized !== undefined) {
      return b.neg().mul(normalized);
    }
  }
  return undefined;
}
