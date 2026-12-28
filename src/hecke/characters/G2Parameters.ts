// G2 root convention: Meinolf Geck and Jean Michel, MIT Chevie.jl tbl/weylg2.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { monomialSquareRoot } from './SplittingRoot.js';

function rootRequired(): never {
  throw new RangeError(
    'G2 calculations need a square root in the rational Laurent coefficient ring; use independent squared parameters or supply rootProduct',
  );
}

/**
 * Exact G2 square root of the two quadratic determinant products.
 * Native equal/cubic preferences precede a validated hint; remaining monomial
 * roots use the positive rational coefficient branch. The result is shared
 * by character traces and Schur elements, so their two-dimensional labels agree.
 * @throws RangeError for an invalid hint or a root outside the Laurent ring.
 */
export function g2RootProduct(
  u: Polynomial,
  v: Polynomial,
  chosen: Polynomial | undefined,
): Polynomial {
  if (chosen !== undefined && !chosen.pow(2).equals(u.mul(v))) {
    throw new RangeError(
      'rootProduct must square to the product of the two parameter determinants',
    );
  }

  // These preferred extensions precede root hints in the native G2 convention.
  if (u.equals(v)) {
    return u;
  }
  if (u.equals(v.pow(3))) {
    return v.pow(2).neg();
  }
  if (v.equals(u.pow(3))) {
    return u.pow(2).neg();
  }
  if (chosen !== undefined) {
    return chosen;
  }

  const root = monomialSquareRoot(u.mul(v));
  if (root === undefined) {
    return rootRequired();
  }
  return root;
}
