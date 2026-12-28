// Native E7 standard-trace Schur products; see E7SchurData.ts.
import type { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import { cyclotomicSchurElement } from '../CyclotomicSchur.js';
import { e7SchurFactors, e7SchurModels } from './E7SchurData.js';

/**
 * Evaluate the aligned Schur product at q=-a/b. It is independent of the E7
 * splitting root, and the two degree-512 labels have the same Schur element.
 * @throws RangeError for zero or nonmonomial quadratic roots.
 */
export function e7SchurElement(row: number, roots: HeckeParameters[number]): Polynomial {
  return cyclotomicSchurElement(e7SchurModels[row], e7SchurFactors, roots);
}
