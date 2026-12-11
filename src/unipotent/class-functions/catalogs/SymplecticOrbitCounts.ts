import { LaurentPolynomial, q } from '../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import { mobius } from './PrimaryCounting.js';
import type { MultiplierSquareClass } from './SymplecticClassTypes.js';

/**
 * Count primitive degree-d trace orbits by the quadratic splitting sign of
 * x^2-y*x+mu. Over F_(q^e), sum chi(y^2-4mu)=-1 and the zero count is two
 * precisely when mu is square there. An even index d/e makes every nonzero
 * discriminant square in F_(q^d). Mobius inversion removes proper subfields;
 * division by d removes Frobenius representatives, without another reciprocal
 * factor: y already identifies x with mu/x. In characteristic two, y=0 is
 * the unique self-dual case. For nonzero y the Artin–Schreier trace gives
 * (q^e-2)/2 split and q^e/2 nonsplit values; an even index makes all q^e-1
 * values split. The same inversion applies. No finite field is selected.
 */
export function symplecticOrbitCount(
  degree: number,
  sign: 1 | -1,
  branch: MultiplierSquareClass,
  characteristic: 0 | 2 = 0,
): RationalLaurentPolynomial {
  if (!Number.isSafeInteger(degree) || degree < 1 || (sign !== 1 && sign !== -1)) {
    throw new RangeError('A trace pool requires positive integral degree and sign +1 or -1');
  }
  let numerator = new LaurentPolynomial([]);
  for (let e = 1; e <= degree; e++) {
    if (degree % e !== 0) {
      continue;
    }
    const index = degree / e;
    const coefficient = mobius(index);
    if (coefficient === 0) {
      continue;
    }
    let twiceCount = new LaurentPolynomial([]);
    if (characteristic === 2) {
      if (index % 2 === 0) {
        if (sign === 1) {
          twiceCount = q.pow(e).sub(1).mul(2);
        }
      } else {
        twiceCount = q.pow(e);
        if (sign === 1) {
          twiceCount = twiceCount.sub(2);
        }
      }
    } else {
      let zeros = 0;
      if (branch === 'square' || e % 2 === 0) {
        zeros = 2;
      }
      if (index % 2 === 0) {
        if (sign === 1) {
          twiceCount = q.pow(e).sub(zeros).mul(2);
        }
      } else {
        twiceCount = q.pow(e).sub(zeros + sign);
      }
    }
    numerator = numerator.add(twiceCount.mul(coefficient));
  }
  return new RationalLaurentPolynomial(numerator, 2n * BigInt(degree));
}
