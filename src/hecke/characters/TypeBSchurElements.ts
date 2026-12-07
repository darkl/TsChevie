// Cancellation-free formula: Chlouveraki--Jacon, Theorem 3.2 (arXiv:1105.5910).
// Normalization agrees with MIT Chevie.jl src/tbl/cmplximp.jl,
// (C) 1998- Gunter Malle and Jean Michel; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { Bipartition } from '../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionStatistic } from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { quantumHookProductAt, schurParameterRatio } from './SchurHooks.js';

/**
 * Standard-trace Schur element in the supplied bipartition convention. Special
 * roots (A,B) give Q=-A/B and chain roots (a,b) give q=-a/b. Multiply the two
 * ordinary quantum-hook products by their generalized cross-hook factors and
 * q^(-n(bar lambda)), where bar lambda sorts all parts of both components.
 * Generalized hook lengths may be negative: unit parameters retain exact
 * Laurent coefficients, including q=1 and vanishing specializations.
 */
export function typeBSchurElement(
  pair: Bipartition,
  special: readonly [Polynomial, Polynomial],
  chain: readonly [Polynomial, Polynomial],
): Polynomial {
  const Q = schurParameterRatio(special);
  const q = schurParameterRatio(chain);
  const merged = [...pair[0], ...pair[1]].sort((a, b) => b - a);
  let result = q.pow(-partitionStatistic(merged));

  for (const component of [0, 1] as const) {
    const outer = pair[component],
      other = pair[1 - component];
    result = result.mul(quantumHookProductAt(outer, q));
    let ratio = Q;
    if (component === 1) {
      ratio = Q.pow(-1);
    }

    for (let row = 0; row < outer.length; row++) {
      for (let column = 0; column < outer[row]; column++) {
        const height = other.filter((part) => part > column).length;
        const hook = outer[row] - row + height - column - 1;
        result = result.mul(q.pow(hook).mul(ratio).add(1));
      }
    }
  }

  return result;
}
