import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../../algebra/MultivariateTypes.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { commonRootParameter } from '../characters/SplittingRoot.js';

/** Validate the pair and snapshot the root before fetching graph data. */
export function graphRoot(
  algebra: HeckeAlgebra,
  choice: MultivariateInput | undefined,
): Polynomial {
  const pair = algebra.parameters[0] ?? ([Polynomial.of(1), Polynomial.of(-1)] as const);
  if (algebra.parameters.some(([a, b]) => !a.equals(pair[0]) || !b.equals(pair[1]))) {
    throw new RangeError('Constant W-graph conversion requires equal ordered parameters');
  }
  let hint: Polynomial | undefined;
  if (choice !== undefined) {
    hint = Polynomial.of(choice);
  }
  const r = commonRootParameter(pair, hint);
  if (r === undefined) {
    throw new RangeError('Use squared parameters or supply an exact rootParameter with r² = −ab');
  }

  return r;
}
