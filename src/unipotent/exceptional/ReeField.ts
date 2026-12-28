// Ree F4 Green conventions follow MIT Chevie.jl src/Ucl.jl and tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';

/** The positive square root in the Ree coefficient field. */
export const root2 = CyclotomicNumber.rootOfUnity(8).sub(CyclotomicNumber.rootOfUnity(8, 3));

/** Express an exact t-polynomial in powers of √Q for Q=2t², including Laurent valuations. */
export function reeF4FieldPolynomial(value: ValuePolynomial): CyclotomicHalfPolynomial {
  return new CyclotomicHalfPolynomial(
    value.coefficients.map((coefficient, i) =>
      CyclotomicNumber.of(coefficient).mul(root2.pow(-value.valuation - i)),
    ),
    value.valuation / 2,
  );
}
