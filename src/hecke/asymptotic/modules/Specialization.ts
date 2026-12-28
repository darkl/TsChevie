// Geck, 0711.2522v4, proof following Theorem 2.9 and Theorem 2.12:
// phi_1: Q[W] -> QJ is an isomorphism on the certified P1-P15 domains.
import { inverse } from '../../../algebra/Matrix.js';
import { Rational } from '../../../algebra/Rational.js';
import { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckeElement } from '../../HeckeElement.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { LusztigHomomorphism } from '../Types.js';

export interface SpecializedLusztigMap {
  readonly algebra: HeckeAlgebra;
  check(): void;
  preimage(word: Word): HeckeElement;
}
/** Share one bounded rational inverse; no products of J basis pairs are requested.
 * Inverse rows are group words and columns are based J labels. */
export function specializedLusztigMap(
  phi: LusztigHomomorphism,
  maximumLinearEntries: bigint,
): SpecializedLusztigMap {
  const target = phi.target,
    n = target.words.length,
    variable = phi.basis.variable,
    algebra = new HeckeAlgebra(phi.source.group, 1);
  let preimages: readonly HeckeElement[] | undefined;
  function check(): void {
    if (BigInt(n) * BigInt(n) > maximumLinearEntries) {
      throw new RangeError('Lusztig specialization exceeds maximumLinearEntries');
    }
  }
  function solve(): readonly HeckeElement[] {
    if (preimages === undefined) {
      check();
      const rows = Array.from({ length: n }, () =>
        Array.from({ length: n }, () => new Rational(0)),
      );
      for (const [x, w] of target.words.entries()) {
        for (const t of phi.basisImage(w).terms) {
          rows[target.wordIndex(t.word)][x] = t.coefficient.evaluate({ [variable]: 1 });
        }
      }
      // The theorem guarantees nonsingularity; inverse also checks it exactly.
      const result = inverse(rows);
      preimages = Object.freeze(
        target.words.map((_, z) =>
          algebra.element(
            result.flatMap((row, x) =>
              row[z].numerator === 0n ? [] : [{ word: target.words[x], coefficient: row[z] }],
            ),
          ),
        ),
      );
    }
    return preimages;
  }
  return Object.freeze({
    algebra,
    check,
    preimage(word: Word): HeckeElement {
      return solve()[target.wordIndex(word)];
    },
  });
}
