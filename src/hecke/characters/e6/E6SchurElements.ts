// Standard-trace E6 Schur models from MIT Chevie.jl; see E6SchurData.ts.
import type { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import { cyclotomicSchurElement } from '../CyclotomicSchur.js';
import { e6SchurFactors, e6SchurModels } from './E6SchurData.js';

/**
 * Evaluate the aligned native cyclotomic product at q=-a/b for the standard trace.
 * @throws RangeError when either root is zero or is not a Laurent monomial.
 */
export function e6SchurElement(row: number, roots: HeckeParameters[number]): Polynomial {
  return cyclotomicSchurElement(e6SchurModels[row], e6SchurFactors, roots);
}
