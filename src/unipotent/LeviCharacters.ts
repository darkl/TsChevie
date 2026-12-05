// Levi character conventions follow MIT Chevie.jl Uch.jl and Lusztig.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { ONE, q, type LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { directProduct } from '../rootdata/RootDatumProduct.js';
import { unipotentCharacters } from './UnipotentCharacters.js';
import type { ExactUnipotentCharacter } from './ExactCharacterTypes.js';
import type { ProductCharacterParameter, UnipotentCharacter } from './UnipotentCharacterTypes.js';

/** Tensor factor catalogs in product order; models index characters independently of the actual Levi lattice. */
export function leviCharacterBasis(
  factors: readonly (RootDatum | RootDatumCoset)[],
): readonly ExactUnipotentCharacter<ProductCharacterParameter>[] {
  return unipotentCharacters(directProduct(...factors)).characters;
}

/** Project a tensor catalog to exact rational degree polynomials for ordinary Levi character maps. */
export function rationalLeviCharacterBasis(
  factors: readonly (RootDatum | RootDatumCoset)[],
): readonly UnipotentCharacter<ProductCharacterParameter>[] {
  return Object.freeze(
    leviCharacterBasis(factors).map((c) =>
      Object.freeze({
        ...c,
        degree: c.degree.toRationalPolynomial(),
        fakeDegree: c.fakeDegree.toRationalPolynomial(),
      }),
    ),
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
