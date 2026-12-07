import { q } from '../../algebra/LaurentPolynomial.js';
import type { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { typeAHookProduct } from '../../unipotent/type-a/TypeADegrees.js';

const hookCache = new Map<string, LaurentPolynomial>();

/** Cancel the formal (q-1)^n before substitution, including when the actual ratio is 1. */
function quantumHookProduct(partition: readonly number[]): LaurentPolynomial {
  const key = partition.join(',');
  const previous = hookCache.get(key);
  if (previous !== undefined) {
    return previous;
  }

  const size = partition.reduce((sum, part) => sum + part, 0);
  const result = typeAHookProduct(partition).divExact(q.sub(1).pow(size));
  hookCache.set(key, result);
  return result;
}

/** Exact quantum-hook product evaluated only after formal cancellation of (q-1)^n. */
export function quantumHookProductAt(partition: readonly number[], ratio: Polynomial): Polynomial {
  const hooks = quantumHookProduct(partition);
  let result = Polynomial.of(0);
  for (let i = hooks.coefficients.length - 1; i >= 0; i--) {
    result = result.mul(ratio).add(hooks.coefficients[i]);
  }

  return result.mul(ratio.pow(hooks.valuation));
}

/** Ordered roots normalize to -a/b; Laurent units keep all inverse powers exact. */
export function schurParameterRatio(roots: readonly [Polynomial, Polynomial]): Polynomial {
  const [a, b] = roots;
  if (a.terms.length !== 1 || b.terms.length !== 1) {
    throw new RangeError('Schur elements require nonzero Laurent-monomial quadratic roots');
  }

  return a.mul(b.pow(-1)).neg();
}
