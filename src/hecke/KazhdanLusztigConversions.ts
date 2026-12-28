// Triangular conversions and signed bar follow MIT Chevie.jl KL.jl:409–485.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { HeckeElement } from './HeckeElement.js';
import type { HeckeTermInput } from './HeckeTypes.js';
import type { KazhdanLusztigBasis } from './KazhdanLusztigBasis.js';
import type { KazhdanLusztigConvention, KazhdanLusztigTerm } from './KazhdanLusztigTypes.js';
import {
  barCoefficient,
  normalizedCoefficient,
  parentCoefficient,
  type WeightedHeckeContext,
} from './WeightedParameters.js';

export function klConvention(convention: KazhdanLusztigConvention): void {
  if (
    convention !== 'c' &&
    convention !== 'cprime' &&
    convention !== 'd' &&
    convention !== 'dprime'
  ) {
    throw new RangeError('A KL basis convention is c, cprime, d or dprime');
  }
}

/** C_w=(-1)^length(w) alt(C'_w). In normalized coordinates alt sends
 * v to v^-1 and t_s to -t_s. Rescale only after applying the involution. */
export function cBasis(
  context: WeightedHeckeContext,
  cp: HeckeElement,
  length: number,
): HeckeElement {
  return context.algebra.element(
    cp.terms.map(({ word, coefficient }) => {
      let value = barCoefficient(context, normalizedCoefficient(context, coefficient, word));
      if ((length + word.length) % 2 !== 0) {
        value = value.neg();
      }
      return { word, coefficient: parentCoefficient(context, value, word) };
    }),
  );
}

/** Dual supports increase in Bruhat order. */
export function klUpper(convention: KazhdanLusztigConvention): boolean {
  return convention === 'd' || convention === 'dprime';
}

/** Every diagonal is v^-L(w) in standard mode and one in normalized mode. */
export function klCoordinates(
  basis: KazhdanLusztigBasis,
  element: HeckeElement,
  convention: KazhdanLusztigConvention,
): readonly KazhdanLusztigTerm[] {
  klConvention(convention);
  if (element.algebra !== basis.algebra) {
    throw new RangeError('KL coordinates require the same parent Hecke algebra');
  }
  const result: KazhdanLusztigTerm[] = [];
  let remaining = element;
  while (!remaining.isZero) {
    let term = remaining.terms[remaining.terms.length - 1];
    if (klUpper(convention)) {
      term = remaining.terms[0];
    }
    const coefficient = normalizedCoefficient(basis, term.coefficient, term.word);
    result.push(Object.freeze({ word: term.word, coefficient }));
    remaining = remaining.sub(basis.basis(term.word, convention).scale(coefficient));
  }
  return Object.freeze(result);
}

/** Canonicalize labels and combine coefficients before expanding the chosen basis. */
export function klExpand(
  basis: KazhdanLusztigBasis,
  terms: readonly HeckeTermInput[],
  convention: KazhdanLusztigConvention,
): HeckeElement {
  klConvention(convention);
  let result = basis.algebra.zero;
  for (const term of basis.algebra.element(terms).terms) {
    result = result.add(basis.basis(term.word, convention).scale(term.coefficient));
  }
  return result;
}
