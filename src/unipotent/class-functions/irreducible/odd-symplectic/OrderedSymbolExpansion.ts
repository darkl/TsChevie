import type {
  ClassicalSymbol,
  SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { symbolFourier, signedTerms, type SignedTerm } from '../ClassicalSymbolExpansion.js';

/** Each summand has two cuspidal supports and ordered trivial and quadratic torus lists. */
export interface OrderedSymbolTerm extends SignedTerm {
  readonly plus: number;
  readonly minus: number;
}

/** Full family Fourier transform followed by the two signed Weyl averages. */
export function* orderedSymbolTerms(
  positive: ClassicalSymbol,
  negative: SymbolRows,
  budget: number,
  sumTransposes: boolean,
): Generator<OrderedSymbolTerm, void, undefined> {
  let count = 0;
  for (const left of symbolFourier(positive.rows, false, budget)) {
    for (const right of symbolFourier(negative, true, budget)) {
      const a = left.h,
        b = right.h;
      // Waldspurger §2.1: F σ = (−1)^(def/2) F. Adding the two
      // ordered Sp rows kills odd b and doubles each surviving column.
      if (sumTransposes && b % 2 !== 0) {
        continue;
      }
      const u = a - (-1) ** a * b,
        v = a + (-1) ** a * b;
      const plus = Math.max(u, -u - 1),
        minus = Math.max(v, -v - 1);
      const weight = left.weight.mul(right.weight).mul(1 + Number(sumTransposes));
      for (const first of signedTerms(left.pair, a + b, -2)) {
        for (const second of signedTerms(right.pair, b + Number(b < 0) + 1, -1)) {
          if (++count > budget) {
            throw new RangeError('Ordered symbol expansion exceeds maximumTerms');
          }
          yield {
            plus,
            minus,
            cycles: [...first.cycles, ...second.cycles],
            weight: weight.mul(first.weight).mul(second.weight),
          };
        }
      }
    }
  }
}
