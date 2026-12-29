// Geck, 0711.2522v4, Theorem 2.9 and Remark 2.11. At v=1, phi maps
// Q[W] isomorphically to QJ. Factor its inverse one left ideal at a time.
import { inverse, transpose } from '../../../algebra/Matrix.js';
import { Rational } from '../../../algebra/Rational.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { distinguishedColumn } from '../LusztigHomomorphism.js';
import type { AsymptoticCharacter, AsymptoticTerm } from '../Types.js';
import {
  addMultiple,
  cyclicCell,
  intertwiners,
  type CyclicCell,
  type GeneratorColumns,
  type Vector,
} from './CyclicCell.js';

export interface RationalAction {
  column(word: Word, source: number): Vector;
  trace(word: Word): Rational;
}

/** Evaluate each cell map F on e_d = n_d t_d. These evaluations form a
 * basis of E since Hom_J(J e_d,E) = e_d E and sum e_d = 1. In that basis
 * t_x sends F(e_d) to F(t_x) on its own cell and to zero elsewhere (P8).
 * Only the final change of basis in E needs a dense inverse. */
export function specializedAction(
  character: AsymptoticCharacter,
  distinguished: readonly AsymptoticTerm[],
  cache: Map<Word, CyclicCell>,
  generators: GeneratorColumns,
  dimension: number,
): RationalAction {
  const { algebra, homomorphism: phi } = character.table;
  const basis: Rational[][] = [];
  const images = new Map<Word, { index: number; image: Vector }[]>();
  const zero = Rational.of(0);
  for (const d of distinguished) {
    const { model, source, sign } = distinguishedColumn(algebra, d);
    let cell = cache.get(d.word);
    if (cell === undefined) {
      cell = cyclicCell(model, source, phi.basis.variable);
      cache.set(d.word, cell);
    }
    for (const columns of intertwiners(cell, generators, dimension)) {
      const index = basis.length;
      basis.push(
        Array.from({ length: dimension }, (_, i) => (columns[source].get(i) ?? zero).mul(sign)),
      );
      for (const [j, image] of columns.entries()) {
        if (image.size !== 0) {
          const word = cell.words[j],
            terms = images.get(word) ?? [];
          terms.push({ index, image });
          images.set(word, terms);
        }
      }
    }
  }
  if (basis.length !== dimension) {
    throw new Error('Cell intertwiner multiplicities do not recover the ordinary degree');
  }
  const dual = inverse(transpose(basis));
  // moduleTerms supplies canonical words. Contract rank-one factors directly
  // for a trace, without asking for the leading coefficient or a dense matrix.
  return {
    column(word: Word, source: number): Vector {
      const result = new Map<number, Rational>();
      for (const { image, index } of images.get(word) ?? []) {
        addMultiple(result, image, dual[index][source]);
      }
      return result;
    },
    trace(word: Word): Rational {
      let value = zero;
      for (const { image, index } of images.get(word) ?? []) {
        for (const [i, c] of image) {
          value = value.add(c.mul(dual[index][i]));
        }
      }
      return value;
    },
  };
}
