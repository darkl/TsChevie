// Levi character conventions follow MIT Chevie.jl Uch.jl and Lusztig.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicHalfPolynomial } from '../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../algebra/Rational.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../algebra/RationalLaurentPolynomial.js';
import { LaurentPolynomial, ONE, q } from '../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { directProduct } from '../../../rootdata/RootDatumProduct.js';
import { unipotentCharacters } from '../../UnipotentCharacters.js';
import type { ExactUnipotentCharacter } from '../../ExactCharacterTypes.js';
import type {
  ProductCharacterParameter,
  UnipotentCharacter,
} from '../../UnipotentCharacterTypes.js';

/** Tensor factor catalogs in product order; models index characters independently of the actual Levi lattice. */
export function leviCharacterBasis(
  factors: readonly (RootDatum | RootDatumCoset)[],
): readonly ExactUnipotentCharacter<ProductCharacterParameter>[] {
  return unipotentCharacters(directProduct(...factors)).characters;
}

/** Substitute q^degree into an integral factor degree or order product, preserving Laurent exponents. */
export function integralLeviPolynomialPower(
  polynomial: ValuePolynomial,
  degree: number,
): LaurentPolynomial {
  if (polynomial.isZero) {
    return new LaurentPolynomial([]);
  }

  const result = Array<bigint>((polynomial.coefficients.length - 1) * degree + 1).fill(0n);

  for (const [i, coefficient] of polynomial.coefficients.entries()) {
    result[i * degree] = Rational.of(coefficient).toBigInt();
  }

  return new LaurentPolynomial(result, degree * polynomial.valuation);
}

/** Substitute q^degree in an exact rational Laurent polynomial, preserving its common denominator. */
export function rationalLeviPolynomialPower(
  polynomial: ValuePolynomial,
  degree: number,
): ValuePolynomial {
  if (!Number.isSafeInteger(degree) || degree < 1) {
    throw new RangeError('Rational Levi field degree must be a positive safe integer');
  }

  if (polynomial instanceof RationalLaurentPolynomial) {
    return new RationalLaurentPolynomial(
      integralLeviPolynomialPower(polynomial.numerator, degree),
      polynomial.denominator,
    );
  }

  return integralLeviPolynomialPower(polynomial, degree);
}

/**
 * Tensor rational degree catalogs, last factor fastest. A rational Frobenius
 * orbit of length d substitutes q^d in its GL/U factor and scales a/A by d.
 * The optional powers are parallel to the factor models; classical factors use 1.
 */
export function rationalLeviCharacterBasis(
  factors: readonly (RootDatum | RootDatumCoset)[],
  powers: readonly number[] = factors.map(() => 1),
): readonly UnipotentCharacter<ProductCharacterParameter>[] {
  if (powers.length !== factors.length || powers.some((d) => !Number.isSafeInteger(d) || d < 1)) {
    throw new RangeError('Rational Levi powers must be positive integers, one per factor');
  }

  const basis = leviCharacterBasis(factors);

  if (powers.every((d) => d === 1)) {
    return Object.freeze(
      basis.map((c) =>
        Object.freeze({
          ...c,
          degree: c.degree.toRationalPolynomial(),
          fakeDegree: c.fakeDegree.toRationalPolynomial(),
        }),
      ),
    );
  }

  const catalogs = factors.map((factor, i) =>
    unipotentCharacters(factor).characters.map((c) => {
      let degree = c.degree;
      let fakeDegree = c.fakeDegree;

      if (powers[i] !== 1) {
        degree = integralLeviPolynomialPower(degree, powers[i]);
        fakeDegree = integralLeviPolynomialPower(fakeDegree, powers[i]);
      }

      return { degree, fakeDegree, a: c.a * powers[i], A: c.A * powers[i] };
    }),
  );

  return Object.freeze(
    basis.map((c, index) => {
      let degree = CyclotomicHalfPolynomial.of(ONE);
      let fakeDegree = CyclotomicHalfPolynomial.of(ONE);
      let a = 0;
      let A = 0;
      let remaining = index;

      for (let i = catalogs.length - 1; i >= 0; i--) {
        const record = catalogs[i][remaining % catalogs[i].length];
        remaining = Math.floor(remaining / catalogs[i].length);
        degree = degree.mul(record.degree);
        fakeDegree = fakeDegree.mul(record.fakeDegree);
        a += record.a;
        A += record.A;
      }

      return Object.freeze({
        ...c,
        degree: degree.toRationalPolynomial(),
        fakeDegree: fakeDegree.toRationalPolynomial(),
        a,
        A,
      });
    }),
  );
}

/** Multiply source degrees by an exact signed degree index, retaining source order for either adjoint direction. */
export function inducedCharacterDegrees(
  characters: readonly UnipotentCharacter[],
  index: LaurentPolynomial,
): readonly ValuePolynomial[] {
  return Object.freeze(
    characters.map((c) => CyclotomicHalfPolynomial.of(c.degree).mul(index).toRationalPolynomial()),
  );
}

/** Split parabolic flag index from invariant degrees; common central directions cancel in the quotient. */
export function splitParabolicIndex(group: RootDatum, levi: RootDatum): LaurentPolynomial {
  const order = (datum: RootDatum): LaurentPolynomial =>
    datum.degrees.reduce((p, d) => p.mul(q.pow(d).sub(1)), ONE);

  return order(group).divExact(order(levi));
}
