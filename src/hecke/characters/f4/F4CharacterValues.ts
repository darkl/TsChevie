// F4 traces follow MIT Chevie.jl src/tbl/weylf4.jl and AdjustHeckeCharTable.
// Meinolf Geck and Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import type { HeckeCharacterValues } from '../HeckeCharacterTypes.js';
import { f4ClassWords } from './F4CharacterData.js';
import { f4NormalizedPolynomials, f4PolynomialIndices } from './F4CharacterPolynomials.js';

const degrees = f4ClassWords.map((word) => {
  const long = word.filter((s) => s < 2).length;
  return [long, word.length - long] as const;
});
const longDegree = Math.max(...degrees.map(([long]) => long));
const shortDegree = Math.max(...degrees.map(([, short]) => short));

/**
 * Native F4 trace matrix at ordered long/short root pairs (a,b),(c,d).
 * A column with L long and S short generators is (-b)^L(-d)^S times
 * the native polynomial in U=-a/b,V=-c/d. Expand a term k*U^i*V^j as
 * k*(-1)^(L+S+i+j)*a^i*b^(L-i)*c^j*d^(S-j) before substitution.
 * The checked bounds i<=L,j<=S make this polynomial evaluation exact at
 * zero, repeated or nonmonomial roots, with no splitting extension.
 * The returned native 25-by-25 matrix and its rows are immutable.
 */
export function f4CharacterValues(
  parameters: readonly [HeckeParameters[number], HeckeParameters[number]],
): HeckeCharacterValues {
  const [a, b] = parameters[0];
  const [c, d] = parameters[1];
  const limits = [longDegree, longDegree, shortDegree, shortDegree];
  const powers = [a, b, c, d].map((root, i) =>
    Array.from({ length: limits[i] + 1 }, (_, exponent) => root.pow(exponent)),
  );

  return Object.freeze(
    f4PolynomialIndices.map((row) =>
      Object.freeze(
        row.map((index, column) => {
          const [long, short] = degrees[column];
          let value = Polynomial.of(0);
          for (const [i, j, coefficient] of f4NormalizedPolynomials[index]) {
            let scalar = coefficient;
            if ((long + short + i + j) % 2 !== 0) {
              scalar = -scalar;
            }

            const term = powers[0][i]
              .mul(powers[1][long - i])
              .mul(powers[2][j])
              .mul(powers[3][short - j]);
            value = value.add(term.mul(scalar));
          }

          return value;
        }),
      ),
    ),
  );
}
