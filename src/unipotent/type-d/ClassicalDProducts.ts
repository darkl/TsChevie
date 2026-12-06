// D prime-to-characteristic order factors follow the invariant-degree formulas.
// Conventions follow MIT Chevie.jl tbl/weyld.jl and tbl/weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, q, type LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';

/**
 * Root-system prime-to-p order factor for split or order-two D_rank.
 * Positive rank gives (q^rank-sign) prod_(i<rank)(q^(2i)-1), with sign=-1
 * in the twisted case. Rank one is the split or anisotropic torus; rank zero
 * returns one. Independent ambient central factors cancel in Levi ratios.
 */
export function classicalDOrderProduct(rank: number, twisted: boolean = false): LaurentPolynomial {
  if (rank === 0) {
    return ONE;
  }

  let product = q.pow(rank).sub(1);

  if (twisted) {
    product = q.pow(rank).add(1);
  }

  for (let i = 1; i < rank; i++) {
    product = product.mul(q.pow(2 * i).sub(1));
  }

  return product;
}
