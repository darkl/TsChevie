import * as api from '../../src/index.js';
import type { HeckeNormalization } from '../../src/hecke/index.js';

/** Build a compatible positive-weight C-prime basis in the supplied ambient frame. */
export function cellExample(
  W: api.Coxeter,
  weights: readonly number[],
  normalization: HeckeNormalization = 'standard',
  variable: string = 'v',
): api.KazhdanLusztigCells {
  const v = api.MultivariateLaurentPolynomial.variable(variable);
  const H = new api.HeckeAlgebra(
    W,
    weights.map((a) => {
      if (normalization === 'normalized') {
        return [v.pow(a), v.pow(-a).neg()] as const;
      }
      return [v.pow(2 * a), -1] as const;
    }),
  );
  return new api.KazhdanLusztigCells(
    new api.KazhdanLusztigBasis(H, weights, { normalization, variable }),
  );
}
