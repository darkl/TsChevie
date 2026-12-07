import { q } from '../../algebra/LaurentPolynomial.js';
import type { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { typeAHookProduct } from '../../unipotent/type-a/TypeADegrees.js';
import { partitionStatistic } from '../../unipotent/classical/characters/SymmetricCharacters.js';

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

/** Standard-trace Schur element: q^(-n(lambda)) times the quantum hook product, q=-a/b. */
export function typeASchurElement(algebra: HeckeAlgebra, partition: readonly number[]): Polynomial {
  const [a, b] = algebra.parameters[0] ?? [Polynomial.of(1), Polynomial.of(-1)];
  if (a.terms.length !== 1 || b.terms.length !== 1) {
    throw new RangeError('Schur elements require nonzero Laurent-monomial quadratic roots');
  }

  // Rescaling each T_s by -1/b preserves the identity-coefficient trace.
  // Schur elements consequently depend only on the normalized roots (q,-1).
  const ratio = a.mul(b.pow(-1)).neg();
  const hooks = quantumHookProduct(partition);
  let result = Polynomial.of(0);
  for (let i = hooks.coefficients.length - 1; i >= 0; i--) {
    result = result.mul(ratio).add(hooks.coefficients[i]);
  }
  return result.mul(ratio.pow(hooks.valuation - partitionStatistic(partition)));
}
