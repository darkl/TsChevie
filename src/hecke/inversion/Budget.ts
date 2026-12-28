import type { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeCoefficientArithmetic } from '../StandardBasis.js';

export interface InverseArithmetic extends HeckeCoefficientArithmetic {
  take(count: bigint): void;
  visit(value: P): void;
}
/** Charge before sparse polynomial allocations; all dominant coefficient work
 * in the existing standard-basis kernel is routed through these operations. */
export function inverseArithmetic(maximum: bigint): InverseArithmetic {
  let used = 0n;
  function take(count: bigint): void {
    if (used + count > maximum) {
      throw new RangeError('Finite Hecke inversion exceeds maximumOperations');
    }
    used += count;
  }
  return Object.freeze({
    take,
    visit(value: P): void {
      take(1n + BigInt(value.terms.length));
    },
    add(left: P, right: P): P {
      take(1n + BigInt(left.terms.length) + BigInt(right.terms.length));
      return left.add(right);
    },
    mul(left: P, right: P): P {
      take(1n + BigInt(left.terms.length) * BigInt(right.terms.length));
      return left.mul(right);
    },
    neg(value: P): P {
      take(1n + BigInt(value.terms.length));
      return value.neg();
    },
  });
}
