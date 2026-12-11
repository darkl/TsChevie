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
 * factor: y already identifies x with mu/x. No finite field is selected.
 */
export function symplecticOrbitCount(
  degree: number,
  sign: 1 | -1,
  branch: MultiplierSquareClass,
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
    let zeros = 0;
    if (branch === 'square' || e % 2 === 0) {
      zeros = 2;
    }
    let twiceCount = new LaurentPolynomial([]);
    if (index % 2 === 0) {
      if (sign === 1) {
        twiceCount = q.pow(e).sub(zeros).mul(2);
      }
    } else {
      twiceCount = q.pow(e).sub(zeros + sign);
    }
    numerator = numerator.add(twiceCount.mul(coefficient));
  }
  return new RationalLaurentPolynomial(numerator, 2n * BigInt(degree));
}
