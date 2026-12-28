// Ordered-root evaluation of the attributed E6 trace polynomials.
import { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import type { HeckeCharacterValues } from '../HeckeCharacterTypes.js';
import { e6ClassWords } from './E6CharacterData.js';
import { e6TraceIndices, e6TracePolynomials } from './E6TracePolynomials.js';

const lengths = e6ClassWords.map((word) => word.length);
const maximumLength = Math.max(...lengths);

/**
 * Homogenize each native P(q) of a length-l word to (-b)^l P(-a/b).
 * Each exponent lies between zero and l, so expanding the powers gives a
 * polynomial in a,b and also defines the zero-root specializations.
 * The result follows native character and class-word order without enumeration.
 */
export function e6CharacterValues(roots: HeckeParameters[number]): HeckeCharacterValues {
  const powers = roots.map((root) =>
    Array.from({ length: maximumLength + 1 }, (_, i) => root.pow(i)),
  );
  return Object.freeze(
    e6TraceIndices.map((row) =>
      Object.freeze(
        row.map((index, column) => {
          const [valuation, coefficients] = e6TracePolynomials[index];
          const length = lengths[column];
          let value = Polynomial.of(0);
          for (const [i, coefficient] of coefficients.entries()) {
            if (coefficient === 0n) {
              continue;
            }
            const exponent = valuation + i;
            let signed = coefficient;
            if ((length + exponent) % 2 !== 0) {
              signed = -signed;
            }
            value = value.add(powers[0][exponent].mul(powers[1][length - exponent]).mul(signed));
          }
          return value;
        }),
      ),
    ),
  );
}
