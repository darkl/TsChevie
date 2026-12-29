import type { Word } from '../../coxeter/Coxeter.js';
import type { AsymptoticHeckeAlgebra } from './Algebra.js';

export interface SparseTerm<C> {
  readonly word: Word;
  readonly coefficient: C;
}
/** Canonical group labels, coefficient addition and ordering shared by J and A⊗J. */
export function normalizeAsymptoticTerms<C, I>(
  algebra: AsymptoticHeckeAlgebra,
  terms: readonly SparseTerm<I>[],
  convert: (value: I) => C,
  plus: (left: C, right: C) => C,
  isZero: (value: C) => boolean,
): readonly SparseTerm<C>[] {
  const values = new Map<number, C>();
  for (const term of terms) {
    const index = algebra.wordIndex(term.word),
      coefficient = convert(term.coefficient),
      previous = values.get(index);
    let value = coefficient;
    if (previous !== undefined) {
      value = plus(previous, coefficient);
    }
    if (isZero(value)) {
      values.delete(index);
    } else {
      values.set(index, value);
    }
  }
  return Object.freeze(
    [...values]
      .sort(([a], [b]) => a - b)
      .map(([i, coefficient]) => Object.freeze({ word: algebra.words[i], coefficient })),
  );
}
/** Bilinear multiplication uses the same integral leading constants in either ring. */
export function multiplyAsymptoticTerms<C>(
  algebra: AsymptoticHeckeAlgebra,
  left: readonly SparseTerm<C>[],
  right: readonly SparseTerm<C>[],
  multiply: (left: C, right: C) => C,
  scale: (value: C, integer: bigint) => C,
): readonly SparseTerm<C>[] {
  const result: SparseTerm<C>[] = [];
  for (const x of left) {
    for (const y of right) {
      const product = algebra.structureConstants(x.word, y.word);
      if (product.length === 0) {
        continue;
      }
      const value = multiply(x.coefficient, y.coefficient);
      for (const z of product) {
        result.push({ word: z.word, coefficient: scale(value, z.coefficient) });
      }
    }
  }
  return result;
}
