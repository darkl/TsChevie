import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../HeckeTypes.js';
import { schurParameterRatio } from './SchurHooks.js';

/** Scalar, initial q-power and cyclotomic orders of a standard-trace Schur element. */
export interface CyclotomicSchurModel {
  readonly coefficient: bigint;
  readonly valuation: number;
  readonly orders: readonly number[];
}

/**
 * Evaluate a native one-parameter product at q=-a/b using exact factor coefficients.
 * A common scaling of the two roots leaves this standard-trace normalization fixed.
 * @throws RangeError when an ordered root is zero or is not a Laurent monomial.
 */
export function cyclotomicSchurElement(
  model: CyclotomicSchurModel,
  factors: Readonly<Record<number, readonly bigint[]>>,
  roots: HeckeParameters[number],
): Polynomial {
  const ratio = schurParameterRatio(roots);
  let value = ratio.pow(model.valuation).mul(model.coefficient);
  for (const order of model.orders) {
    const coefficients = factors[order];
    let factor = Polynomial.of(0);
    for (let i = coefficients.length - 1; i >= 0; i--) {
      factor = factor.mul(ratio).add(coefficients[i]);
    }
    value = value.mul(factor);
  }
  return value;
}
