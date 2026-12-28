// Standard-trace E6 Schur models from MIT Chevie.jl; see E6SchurData.ts.
import { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import { schurParameterRatio } from '../SchurHooks.js';
import { e6SchurFactors, e6SchurModels } from './E6SchurData.js';

/**
 * Evaluate the aligned Schur element for tau(T_w)=delta(w,1).
 * The native scalar*q^valuation*product(Phi_d(q)) uses q=-a/b.
 * Laurent-unit roots retain all negative powers exactly. Common scaling
 * of both roots leaves this normalization unchanged.
 * @throws RangeError when either root is zero or is not a Laurent monomial.
 */
export function e6SchurElement(row: number, roots: HeckeParameters[number]): Polynomial {
  const ratio = schurParameterRatio(roots);
  const model = e6SchurModels[row];
  let value = ratio.pow(model.valuation).mul(model.coefficient);
  for (const order of model.orders) {
    const coefficients = e6SchurFactors[order];
    let factor = Polynomial.of(0);
    for (let i = coefficients.length - 1; i >= 0; i--) {
      factor = factor.mul(ratio).add(coefficients[i]);
    }
    value = value.mul(factor);
  }
  return value;
}
