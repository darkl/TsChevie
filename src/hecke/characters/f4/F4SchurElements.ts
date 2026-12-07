// Standard-trace F4 Schur models: Meinolf Geck and Jean Michel, MIT Chevie.jl.
// Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../../HeckeTypes.js';
import { schurParameterRatio } from '../SchurHooks.js';
import { f4SchurModels, f4SchurRows } from './F4SchurData.js';
import type { F4SchurOrder, F4SchurPowers } from './F4SchurData.js';

const cyclotomic: Readonly<Record<F4SchurOrder, readonly number[]>> = {
  1: [-1, 1],
  2: [1, 1],
  3: [1, 1, 1],
  4: [1, 0, 1],
  6: [1, -1, 1],
};

/** A native row can reverse either ordered pair or exchange the two pairs. */
function orderedRatio(index: number, ratios: readonly Polynomial[]): Polynomial {
  const ratio = ratios[Math.floor(index / 2)];
  if (index % 2 !== 0) {
    return ratio.pow(-1);
  }

  return ratio;
}

/**
 * Standard identity-coefficient-trace Schur element at one native F4 character row.
 * Each model is a rational monomial times cyclotomic factors of monomials in
 * a/b and c/d. Apply the row's ordered-pair permutation before evaluating it;
 * these are raw ratios, with the opposite sign to normalized U=-a/b,V=-c/d.
 * Balanced four-root exponents preserve independent common-pair scaling.
 * The products are Laurent polynomials and need no square-root extension.
 * @param row Zero-based index in the checked native degree/b-invariant/prime order.
 * @param parameters Ordered long and short root pairs in the identified paired frame.
 * @throws RangeError for zero or nonmonomial quadratic roots. The public table validates rows.
 */
export function f4SchurElement(
  row: number,
  parameters: readonly [HeckeParameters[number], HeckeParameters[number]],
): Polynomial {
  const ratios = parameters.map((pair) => schurParameterRatio(pair).neg());
  const descriptor = f4SchurRows[row];
  const model = f4SchurModels[descriptor.model];
  const a = orderedRatio(descriptor.ratios[0], ratios);
  const b = orderedRatio(descriptor.ratios[1], ratios);
  const monomial = (powers: F4SchurPowers): Polynomial => a.pow(powers[0]).mul(b.pow(powers[1]));
  let result = monomial(model.shift).mul(model.coefficient);
  for (const [order, long, short] of model.factors) {
    const x = monomial([long, short]);
    const coefficients = cyclotomic[order];
    let factor = Polynomial.of(0);
    for (let i = coefficients.length - 1; i >= 0; i--) {
      factor = factor.mul(x).add(coefficients[i]);
    }

    result = result.mul(factor);
  }

  return result;
}
