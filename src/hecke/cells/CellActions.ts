import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeElement } from '../HeckeElement.js';
import type { KazhdanLusztigBasis } from '../KazhdanLusztigBasis.js';
import type { KazhdanLusztigCellTerm } from './CellTypes.js';

/** Triangular substitution: the leading coefficient of C'_w is a Laurent unit. */
export function cprimeCoordinates(
  basis: KazhdanLusztigBasis,
  element: HeckeElement,
): readonly KazhdanLusztigCellTerm[] {
  if (element.algebra !== basis.algebra) {
    throw new RangeError('C-prime coordinates require the same parent Hecke algebra');
  }
  const result: KazhdanLusztigCellTerm[] = [];
  const v = Polynomial.variable(basis.variable);
  let remaining = element;

  while (!remaining.isZero) {
    // Standard terms are sorted by length. Subtracting C'_w removes this
    // leading term and introduces only shorter supports, so the loop terminates.
    const term = remaining.terms[remaining.terms.length - 1];
    let coefficient = term.coefficient;
    if (basis.normalization === 'standard') {
      coefficient = coefficient.mul(v.pow(basis.weight(term.word)));
    }
    result.push(Object.freeze({ word: term.word, coefficient }));
    remaining = remaining.sub(basis.basis(term.word).scale(coefficient));
  }
  return Object.freeze(result);
}
