import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { HeckeElement } from '../HeckeElement.js';
import type { HeckeRepresentationColumn, IndexedHeckeRepresentation } from './Types.js';

type Input = Word | HeckeElement;
type Vector = ReadonlyMap<number, Polynomial>;
export type IndexedAction = Pick<IndexedHeckeRepresentation, 'column' | 'trace'>;

/**
 * Extend a representation on written words to arbitrary linear combinations.
 * The provider may accumulate diagonal coefficients in a cheaper ring before
 * lifting them to the parent. Neither operation asks for a dense matrix.
 */
export function indexedAction(
  algebra: HeckeAlgebra,
  dimension: number,
  wordColumn: (word: Word, source: number) => Vector,
  wordTrace: (word: Word) => Polynomial,
): IndexedAction {
  function checkParent(input: HeckeElement): void {
    if (input.algebra !== algebra) {
      throw new RangeError('An indexed action requires the same parent Hecke algebra');
    }
  }
  function image(input: Input, source: number): Vector {
    if (!(input instanceof HeckeElement)) {
      return wordColumn(input, source);
    }
    checkParent(input);
    const entries = new Map<number, Polynomial>();
    for (const { word, coefficient } of input.terms) {
      for (const [row, c] of wordColumn(word, source)) {
        const value = c.mul(coefficient).add(entries.get(row) ?? 0);
        entries.set(row, value);
      }
    }
    return entries;
  }
  function column(input: Input, source: number): HeckeRepresentationColumn {
    if (!Number.isSafeInteger(source) || source < 0 || source >= dimension) {
      throw new RangeError('Source column outside the representation basis');
    }
    const entries = [...image(input, source)]
      .filter(([, coefficient]) => !coefficient.isZero)
      .sort(([i], [j]) => i - j)
      .map(([row, coefficient]) => Object.freeze({ row, coefficient }));
    return Object.freeze(entries);
  }
  function trace(input: Input): Polynomial {
    if (!(input instanceof HeckeElement)) {
      return wordTrace(input);
    }
    checkParent(input);
    let sum = Polynomial.of(0);
    for (const { word, coefficient } of input.terms) {
      sum = sum.add(wordTrace(word).mul(coefficient));
    }
    return sum;
  }
  return { column, trace };
}
